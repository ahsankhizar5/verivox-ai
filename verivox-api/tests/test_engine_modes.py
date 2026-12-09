import os
import sys
import tempfile
import unittest
import wave
from pathlib import Path
from unittest.mock import patch

import numpy as np
import torch
from fastapi.testclient import TestClient

API_ROOT = Path(__file__).resolve().parents[1]
if str(API_ROOT) not in sys.path:
    sys.path.insert(0, str(API_ROOT))

import lime_inference  # noqa: E402
import verivox_api  # noqa: E402


class DummyWav2VecExtractor:
    def __call__(self, audio_batch, sampling_rate=16000, return_tensors="pt", padding=True):
        if isinstance(audio_batch, np.ndarray) and audio_batch.ndim == 1:
            arr = audio_batch[None, :]
        else:
            arr = np.asarray(audio_batch, dtype=np.float32)
        return {"input_values": torch.tensor(arr, dtype=torch.float32)}


class DummyLogitsOutput:
    def __init__(self, logits: torch.Tensor):
        self.logits = logits


class DummyWav2VecModel:
    def __init__(self):
        self.calls = 0

    def to(self, _device):
        return self

    def eval(self):
        return self

    def __call__(self, input_values: torch.Tensor):
        self.calls += 1
        batch_size = input_values.shape[0]
        # Class 0 = fake (spoof), Class 1 = real (bonafide)
        # Produce deterministic high spoof logits when signal amplitude is higher
        peaks = torch.max(torch.abs(input_values), dim=1).values
        fake_logit = torch.where(peaks > 0.35, torch.tensor(2.4), torch.tensor(-1.8))
        real_logit = -fake_logit
        logits = torch.stack([fake_logit, real_logit], dim=1)
        assert logits.shape == (batch_size, 2)
        return DummyLogitsOutput(logits)


def write_test_wav(path: str, amplitude: float = 0.5, seconds: float = 1.2, sr: int = 16000) -> None:
    t = np.linspace(0, seconds, int(sr * seconds), endpoint=False)
    samples = amplitude * np.sin(2 * np.pi * 210.0 * t)
    pcm = np.clip(samples * 32767.0, -32768, 32767).astype(np.int16)
    with wave.open(path, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())


class VeriVoxEngineModeTests(unittest.TestCase):
    def setUp(self):
        self.config_path = str(API_ROOT / "config" / "AASIST.conf")
        self.tmp_dir = tempfile.TemporaryDirectory()
        self.wav_path = os.path.join(self.tmp_dir.name, "sample.wav")
        write_test_wav(self.wav_path, amplitude=0.55)

    def tearDown(self):
        self.tmp_dir.cleanup()

    def test_wav2vec2_primary_mode_scores_without_calling_aasist_forward(self):
        dummy_w2v = DummyWav2VecModel()
        with patch.dict(
            os.environ,
            {"PRIMARY_ENGINE_MODE": "wav2vec2", "ENABLE_ENSEMBLE_MODEL": "false"},
            clear=False,
        ):
            analyzer = lime_inference.VeriVoxLimeAnalyzer(
                self.config_path, device="cpu", groq_api_key=None
            )
            analyzer.w2v_extractor = DummyWav2VecExtractor()
            analyzer.w2v_model = dummy_w2v

            with patch.object(
                analyzer,
                "predict_audio_batch",
                side_effect=AssertionError("AASIST forward pass should not run in wav2vec2 primary /predict"),
            ):
                result = analyzer.predict(self.wav_path)

        self.assertEqual(analyzer.primary_engine_mode, "wav2vec2")
        self.assertEqual(result["predicted_label"], "spoof")
        self.assertEqual(result["audio_debug"]["selection_mode"], "wav2vec2_primary")
        self.assertEqual(result["audio_debug"]["primary_engine"], "wav2vec2")
        self.assertGreater(dummy_w2v.calls, 0)

    def test_wav2vec2_mode_falls_back_to_aasist_when_wav2vec2_unavailable(self):
        with patch.dict(
            os.environ,
            {"PRIMARY_ENGINE_MODE": "wav2vec2", "ENABLE_ENSEMBLE_MODEL": "false"},
            clear=False,
        ):
            analyzer = lime_inference.VeriVoxLimeAnalyzer(
                self.config_path, device="cpu", groq_api_key=None
            )
            result = analyzer.predict(self.wav_path)

        self.assertEqual(result["audio_debug"]["selection_mode"], "aasist_fallback")
        self.assertIn(result["predicted_label"], ("spoof", "bonafide"))

    def test_deterministic_explanation_without_groq_key_has_no_em_dashes_or_error_leak(self):
        with patch.dict(
            os.environ,
            {"PRIMARY_ENGINE_MODE": "aasist", "ENABLE_ENSEMBLE_MODEL": "false"},
            clear=False,
        ):
            analyzer = lime_inference.VeriVoxLimeAnalyzer(
                self.config_path, device="cpu", groq_api_key=None
            )
            report = analyzer.generate_lime_report(88.4, 0.40, 0.90)

        self.assertNotIn("LLM Failed", report)
        self.assertNotIn("\u2014", report)
        self.assertNotIn("\u2013", report)
        self.assertNotIn("--", report)
        self.assertIn("0.4s", report.replace("0.40s", "0.4s"))

    def test_healthz_exposes_primary_engine_and_model_readiness(self):
        with patch.dict(
            os.environ,
            {"PRIMARY_ENGINE_MODE": "wav2vec2", "ENABLE_ENSEMBLE_MODEL": "false"},
            clear=False,
        ):
            analyzer = lime_inference.VeriVoxLimeAnalyzer(
                self.config_path, device="cpu", groq_api_key=None
            )
            analyzer.w2v_model = DummyWav2VecModel()
            analyzer.w2v_extractor = DummyWav2VecExtractor()

        verivox_api.app.state.analyzer = analyzer
        client = TestClient(verivox_api.app, raise_server_exceptions=True)
        res = client.get("/healthz")
        self.assertEqual(res.status_code, 200)
        payload = res.json()
        self.assertEqual(payload["status"], "ok")
        self.assertEqual(payload["analyzer_loaded"], True)
        self.assertEqual(payload["primary_engine"], "wav2vec2")
        self.assertEqual(payload["wav2vec2_loaded"], True)
        self.assertEqual(payload["aasist_loaded"], True)

    def test_predict_supports_per_request_engine_mode_override_for_aasist_and_ensemble(self):
        with patch.dict(
            os.environ,
            {"PRIMARY_ENGINE_MODE": "wav2vec2", "ENABLE_ENSEMBLE_MODEL": "false"},
            clear=False,
        ):
            analyzer = lime_inference.VeriVoxLimeAnalyzer(
                self.config_path, device="cpu", groq_api_key=None
            )
            analyzer.w2v_model = DummyWav2VecModel()
            analyzer.w2v_extractor = DummyWav2VecExtractor()

        verivox_api.app.state.analyzer = analyzer
        verivox_api.app.state.api_secret_key = "test-secret"
        client = TestClient(verivox_api.app, raise_server_exceptions=True)

        with open(self.wav_path, "rb") as fh:
            res_aasist = client.post(
                "/predict",
                headers={"X-API-Key": "test-secret"},
                files={"file": ("sample.wav", fh.read(), "audio/wav")},
                data={"engine_mode": "aasist"},
            )
        self.assertEqual(res_aasist.status_code, 200)
        aasist_body = res_aasist.json()
        self.assertEqual(aasist_body["engine_used"], "aasist_primary")
        self.assertEqual(aasist_body["debug"]["audio"]["requested_engine"], "aasist")

        with open(self.wav_path, "rb") as fh:
            res_ensemble = client.post(
                "/predict",
                headers={"X-API-Key": "test-secret"},
                files={"file": ("sample.wav", fh.read(), "audio/wav")},
                data={"engine_mode": "ensemble"},
            )
        self.assertEqual(res_ensemble.status_code, 200)
        ensemble_body = res_ensemble.json()
        self.assertEqual(ensemble_body["engine_used"], "ensemble_w2v2_aasist")
        self.assertEqual(ensemble_body["debug"]["audio"]["requested_engine"], "ensemble")

    def test_research_759k_model_matches_committed_best_checkpoint(self):
        import importlib.util
        import json

        research_model_path = API_ROOT.parent / "verivox-research" / "models" / "AASIST.py"
        spec = importlib.util.spec_from_file_location("verivox_research_aasist", str(research_model_path))
        mod = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(mod)

        with open(self.config_path, "r", encoding="utf-8") as f:
            cfg = json.load(f)["model_config"]
        model = mod.Model(cfg)
        param_count = sum(p.numel() for p in model.parameters())
        self.assertEqual(param_count, 759114)
        state = torch.load(API_ROOT / "config" / "best.pth", map_location="cpu")
        model.load_state_dict(state, strict=True)


if __name__ == "__main__":
    unittest.main()
