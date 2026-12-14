# Open blockers

| Id | Ids | Reason | Impact | Workaround | Resolution | Owner |
|---|---|---|---|---|---|---|
| BLK-001 | LIM-071, LIM-072, LIM-076, LIM-079, LIM-057, LIM-109, LIM-085, LIM-111 | No connected physical device. Two installed API 37 images and WHPX found. Project-specific ANDROID_AVD_HOME is needed. | API 37 emulator enrollment, cold start and Keystore return exercised. No physical device, audible playback, OEM or assistive evidence. | Use only DoseV3 on emulator-5582. Never wipe Dose. | Run signed device protocol with actual hardware | Device lab |
| BLK-002 | LIM-025, LIM-028, LIM-050, LIM-068, LIM-069, LIM-113, LIM-114 | Independent clinical, language and study approvals absent | No clinical claims or patient testing | Use fictional fixtures | Secure qualified reviewers, authorized data and ethics approval | Clinical lead |
| BLK-003 | LIM-013, LIM-039, LIM-040, LIM-047, CRIT-029 | No authorized product or interaction reference | No real dispensing | Reject unverified products | Validate product source and licensed interaction reference | Pharmacy |
| BLK-004 | LIM-026, LIM-027 | Served checkpoint and capped evaluation unconfirmed | No comparative model scores | Keep local baseline | Verify hosted base and checkpoint plus evaluation permission | ML lead |
| BLK-005 | LIM-091, LIM-115, LIM-116, LIM-117, LIM-083, LIM-085 | External security, legal and licensing assessments outstanding | No production distribution | Restrict local fictional use | Independent audit and documented authorization | Governance lead |
