# Medication-transition evidence matrix

Public-source review on 14 December 2026. No vendor access, hands-on competitor tests, matched outcomes or verified price quotations. A protocol establishes study design only. Store listings and vendor claims describe offered functions. They cannot establish superiority. The rubric scores documentation coverage, not safety, performance or effectiveness.

## Weights and grading

|Dimension|Weight|Matched observation required|
|---|---:|---|
|T transitions|12|Identify all changed and discontinued lines|
|I product identity|10|Detect look-alike wrong strength|
|L literacy accessibility|9|Finish without reading or staff intervention|
|V visual or spoken guide|7|Identify the confirmed quantity from a cue|
|B active teach-back|10|Demonstrate the full selection|
|C targeted correction|8|Identify both-pack error and correct shuffled retry|
|O offline|8|Cold replay after loss of network|
|U updates|7|Install withdrawal and reject stale replay|
|S security|5|Reject mismatched recipient and forged returns|
|P privacy|5|Demonstrate consent and removal controls|
|R scheduling|4|Observe delivery and replacement|
|G caregiver|3|Separate roles and assistance|
|W workflow|4|Record staff steps and active time|
|F performance|2|Measure p75 across the same devices|
|D deployment cost|2|Obtain operating cost per 100 transfers|
|H real-world usability|2|Independently observed assisted and unaided tasks|
|E clinical evidence|2|Review applicable independent outcome data|

For each dimension, 2 means the source directly describes the capability, 1 means adjacent or partial support, 0 requires explicit documented absence. Every unlisted dimension is unknown and excluded from both numerator and denominator. A row reports weighted points earned out of twice the covered weight. Independent performance is unmeasured for every row. Different denominators make rankings inappropriate.

|ID and public evidence|Use, dependencies and scope of evidence|Documented scores|Weighted points|Priority matched test|
|---|---|---|---:|---|
|COMP-001 [PictureRx illustrated instructions study](https://ajmc.s3.amazonaws.com/_media/_pdf/AJMC_12_14_Mohan_e547to555.pdf)|Illustrated medication lists with dose, purpose and directions. Study context, current commercial packaging unknown.|L2 V2 H1|34/36|Compare first unaided selection and 24-hour recall against equivalent printed material.|
|COMP-002 [Duke PillBox catalogue](https://apps.smarthealthit.org/app/duke-pillbox) and [digital pillbox feasibility research](https://pubmed.ncbi.nlm.nih.gov/28282304/)|Interactive pill organization for daily and weekly schedules and reconciliation. The paper concerns feasibility of the approach. Exact product version equivalence unknown.|B2 R1 W1 V1|35/50|Compare independent sorting of old and current packs after a replacement.|
|COMP-003 [MayaRED transitions of care](https://mayamd.ai/transitions-of-care)|Discharge teach-back, explanation of reconciled changes and follow-up staff. Vendor describes a billing model specific to its context. Local Indian costs unknown.|T2 B2 W2|52/52|Test practical recognition after verbal teaching with the same scripted instructions.|
|COMP-004 [FDB Meducation](https://www.fdbhealth.com/solutions/meducation-patient-medication-instructions.aspx?sc_lang=en)|Multilingual patient information and pharmacy labeling. Describes over 30 languages. Independent Tamil comprehension and licensing terms require verification.|L2 V1 W2|33/40|Compare language accuracy and independently selected amount.|
|COMP-005 [SAM study](https://pubmed.ncbi.nlm.nih.gov/34159299/) and [protocol](https://pmc.ncbi.nlm.nih.gov/articles/PMC11590805/)|Post-discharge medication list and alerts for patients, caregivers and pharmacists using dispensation data. Regional data integration is a deployment consideration.|T1 G2 W2|26/38|Measure transition error recognition before a refill or adherence event.|
|COMP-006 [Medisafe Medfriend](https://help-center.medisafe.com/en/articles/8097801-what-is-a-medfriend-and-how-does-the-feature-work)|Reminder escalation to a chosen contact when notifications receive no response. Requires contact setup. An unanswered notification alone does not demonstrate missed ingestion.|G2 R2|14/14|Distinguish ignored reminders from incorrect rehearsal choices.|
|COMP-007 [MyTherapy listing](https://apps.apple.com/us/app/pill-reminder-mytherapy/id662170995)|App-based scheduling, dose tracking, medication supply and calendar. Store listing does not quantify staff integration costs.|R2|8/8|Compare scheduling setup time, assistance and ability to explain a changed plan.|
|COMP-008 [ScripTalk](https://www.envisionamerica.com/scriptalk)|Pharmacy-programmed RFID label read by app or dedicated station. Specialized equipment and fulfillment are material dependencies. Pricing for this deployment unknown.|I2 L2 V2 W2|60/60|Measure nonvisual product retrieval using authorized packs and appropriate assistive equipment.|

Dose Rehearsal currently demonstrates a fictional replacement, error-specific retry and signed manual transfer. Physical identity, unassisted use, comparative performance, local licensing and patient outcomes remain open. Reconcile any later claims with [the study protocol](CLINICAL_VALIDATION_PROTOCOL.md). Preserve the source, version, territory and date for every new measurement. No use of these scores as evidence of therapeutic benefit.
