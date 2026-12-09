# VeriVox v1.0 Research Core (AASIST-X Training & Evaluation Suite)

Here's our reproducible PyTorch training, validation, and ASVspoof evaluation pipeline for the **VeriVox v1.0** countermeasure we submitted to *Journal of Voice* (*"VeriVox: Explainable Audio Anti-Spoofing Using Spectro-Temporal Graph Attention and Localized Waveform Evidence"*).

Starting from NAVER's open-source [AASIST](https://github.com/clovaai/aasist) codebase (`297K` parameters, `0.83%` EER), we didn't just retrain the default model. Our modified `AASIST-X` network (`models/AASIST.py`, **`759,114` trainable parameters**) adds three targeted architectural changes:

1. **Max-Feature-Map (MFM) Residual Encoder Blocks:** We swapped single-path residual activations for competitive pairwise channel suppression (`2C -> C`) across all six 2D convolutional residual blocks so redundant channel noise drops out early.
2. **Attentive Statistics Pooling (ASP) on Spectral & Temporal Branches:** We replaced fixed max/mean readout before the graph attention layers with weighted mean and standard deviation pooling (`asp_S`, `asp_T`) projected back into node embeddings.
3. **5-Layer Deep MFM Classification Backend:** We expanded the shallow readout head into a five-layer classifier with MFM activations and `0.3` dropout (`out_layer`), cutting our ASVspoof 2019 LA Equal Error Rate by **40.1%** relative to vanilla AASIST.

## Benchmark Summary

We trained our `759K` model from scratch on raw 16 kHz waveforms (`64,600` samples, `~4.04 s`) from the ASVspoof 2019 Logical Access (`LA`) training partition (`100` epochs, batch size `24`, Adam `lr=1e-4` with cosine annealing to `5e-6`, CCE loss, Stochastic Weight Averaging):

| Evaluation Protocol | Model | Parameters | EER (%) | min t-DCF | Notes |
|:--- |:--- | ---: | ---: | ---: |:--- |
| ASVspoof 2019 LA Eval (`A07` to `A19`) | Vanilla `clovaai/aasist` | `297K` | `0.830%` | `0.0275` | Published baseline |
| **ASVspoof 2019 LA Eval (`A07` to `A19`)** | **VeriVox `AASIST-X` (Ours)** | **`759K`** | **`0.497%`** | **`0.0164`** | **40.1% relative EER reduction** |
| ASVspoof 2021 LA Eval (Zero-Shot) | VeriVox `AASIST-X` | `759K` | `15.350%` | `0.357` | Unseen telephony / codec compression |
| ASVspoof 2019 PA Eval (Zero-Shot) | VeriVox `AASIST-X` | `759K` | `15.942%` | `0.385` | Unseen physical loudspeaker replay |

You don't have to take our summary table on faith. We've committed the raw ASVspoof 2019 LA evaluation log at [`../verivox-api/benchmarks/ASVspoof2019_LA_t-DCF_EER.txt`](../verivox-api/benchmarks/ASVspoof2019_LA_t-DCF_EER.txt), and you'll find our `3.13 MB` trained checkpoint (`best.pth`) at [`../verivox-api/config/best.pth`](../verivox-api/config/best.pth) as well as on [Hugging Face Models](https://huggingface.co/ahsankhizar/verivox-aasist-x) and [Kaggle Models](https://www.kaggle.com/models/ahsankhizar1/verivox-aasist-x).

## Reproducing Training & Evaluation

### 1. Install Dependencies

```bash
cd verivox-research
pip install -r requirements.txt
```

### 2. Prepare ASVspoof 2019 LA Data

Grab `LA.zip` from [Edinburgh DataShare](https://datashare.ed.ac.uk/handle/10283/3336) (or run `python download_dataset.py`), extract it into `./LA/`, and make sure `"database_path": "./LA/"` in `config/AASIST.conf` matches your folder.

### 3. Evaluate Our Committed `759K` Checkpoint

We've already pointed `config/AASIST.conf` to `../verivox-api/config/best.pth`, so you can run evaluation right away:

```bash
python main.py --eval --config ./config/AASIST.conf
```

### 4. Retrain from Scratch (CUDA GPU Required)

If you'd like to retrain our model from scratch on a CUDA GPU, run:

```bash
python main.py --config ./config/AASIST.conf --seed 1234
```

You can also run the baseline configs (`config/RawNet2_baseline.conf` and `config/RawGATST_baseline.conf`) if you're comparing against `RawNet2` or `RawGAT-ST`.

## Research Team & Attribution

Our `v1.0` `AASIST-X` research model and *Journal of Voice* manuscript were built by our UET Taxila team: **Muhammad Sohaib**, **Ayeza Irfan**, **Ahsan Khizar**, and **Basat Maqsood**, supervised by **Dr. Ali Javed** (Senior Member, IEEE) with **Muteb Aljasem** (Bowling Green State University).

We've kept NAVER Corp.'s original MIT `LICENSE` and `NOTICE` in this folder for the upstream `clovaai/aasist` training code.
