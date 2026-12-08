"""
Publish VeriVox AASIST-X (0.497% EER) weights and model card to Hugging Face Models and Kaggle Models.

Usage:
  python scripts/publish_model_hubs.py --hf-repo ahsankhizar/verivox-aasist-x --kaggle-handle ahsankhizar1/verivox-aasist-x/pyTorch/v1
"""

import argparse
import os
import shutil
import tempfile
from pathlib import Path


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Publish VeriVox AASIST-X to Hugging Face and Kaggle.")
    parser.add_argument(
        "--hf-repo",
        default="ahsankhizar/verivox-aasist-x",
        help="Target Hugging Face model repo ID.",
    )
    parser.add_argument(
        "--hf-token",
        default=os.getenv("HF_TOKEN") or os.getenv("HUGGINGFACE_HUB_TOKEN"),
        help="Hugging Face write token (optional if logged in via huggingface-cli).",
    )
    parser.add_argument(
        "--kaggle-handle",
        default="ahsankhizar1/verivox-aasist-x/pyTorch/v1",
        help="Target Kaggle Model variation handle (<owner>/<model>/<framework>/<variation>).",
    )
    parser.add_argument(
        "--stage-dir",
        default=None,
        help="Optional local folder to stage bundle files without uploading.",
    )
    parser.add_argument("--skip-hf", action="store_true", help="Skip Hugging Face upload.")
    parser.add_argument("--skip-kaggle", action="store_true", help="Skip Kaggle upload.")
    return parser.parse_args()


def stage_bundle(api_root: Path, dest: Path) -> None:
    dest.mkdir(parents=True, exist_ok=True)
    mapping = {
        api_root / "MODEL_CARD.md": dest / "README.md",
        api_root / "config" / "best.pth": dest / "best.pth",
        api_root / "config" / "AASIST.conf": dest / "AASIST.conf",
        api_root / "models" / "AASIST.py": dest / "AASIST.py",
        api_root / "benchmarks" / "ASVspoof2019_LA_t-DCF_EER.txt": dest / "ASVspoof2019_LA_t-DCF_EER.txt",
    }
    for src, dst in mapping.items():
        if not src.exists():
            raise FileNotFoundError(f"Required model artifact missing: {src}")
        shutil.copy2(src, dst)


def publish_hf(bundle_dir: Path, repo_id: str, token: str | None) -> None:
    from huggingface_hub import HfApi

    api = HfApi(token=token)
    api.create_repo(repo_id=repo_id, repo_type="model", private=False, exist_ok=True)
    api.upload_folder(
        repo_id=repo_id,
        repo_type="model",
        folder_path=str(bundle_dir),
        commit_message="Publish VeriVox AASIST-X (0.4974% EER ASVspoof 2019 LA) weights and model card",
    )
    print(f"Published Hugging Face model: https://huggingface.co/{repo_id}")


def publish_kaggle(bundle_dir: Path, handle: str) -> None:
    import kagglehub

    kagglehub.model_upload(
        handle=handle,
        local_model_dir=str(bundle_dir),
        license_name="MIT",
        version_notes="VeriVox AASIST-X 100-epoch ASVspoof 2019 LA checkpoint (0.4974% EER, 0.0164 min t-DCF)",
    )
    owner_slug = "/".join(handle.split("/")[:2])
    print(f"Published Kaggle model: https://www.kaggle.com/models/{owner_slug}")


def main() -> int:
    args = parse_args()
    api_root = Path(__file__).resolve().parents[1]

    if args.stage_dir:
        stage_path = Path(args.stage_dir).resolve()
        stage_bundle(api_root, stage_path)
        print(f"Staged AASIST-X model bundle in {stage_path}")
        if args.skip_hf and args.skip_kaggle:
            return 0

    with tempfile.TemporaryDirectory() as tmp:
        bundle_dir = Path(args.stage_dir).resolve() if args.stage_dir else Path(tmp)
        if not args.stage_dir:
            stage_bundle(api_root, bundle_dir)

        if not args.skip_hf:
            publish_hf(bundle_dir, args.hf_repo, args.hf_token)
        if not args.skip_kaggle:
            publish_kaggle(bundle_dir, args.kaggle_handle)

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
