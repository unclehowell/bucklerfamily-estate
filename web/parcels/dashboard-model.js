/* Estate parcels A, A1, A2, B, C: from data/core/records/parcels.json, data/parcel-stories.json and the instruments list on /parcels/. Instruments and events are stored once and tagged with the parcel(s) they belong to (p). */
window.__PARCELS_MODEL = {
 "parcels": [
  {
   "id": "mA",
   "rec": "PL-0001",
   "model": "A",
   "title": "Parcel A \u2014 the manor house parcel (centre of the Cedwyn estate)",
   "desc": "Parcel A is the centre of the Cedwyn estate model: the manor house parcel, comprising A1 (the northern woodland, PL-0002) and A2 (the house, buildings and garden, PL-0003). The green south of the house is outside Parcel A and is modelled separately as Parcel C (PL-0005); the eastern fields are Parcel B (PL-0004). The family's corrected research position is that Frederick Buckler's agricultural tenancy related to Parcel B only, there was no tenancy of Parcel A, and Mary Williams's occupation and ownership position in A2 were independent. This is a working analytical model, not a surveyed boundary or final legal determination: the original 1877 instrument (EV-0006), the 1928 evidence (EV-0016) and the title instruments remain the test. The c.1841 tithe holding (EV-0215) is a different mapping system and is not yet reconciled plot by plot to this model.",
   "limits": "Analytical reconstruction, not a surveyed boundary or final legal determination. The original 1877 instrument, plan, 1928 evidence and title instruments remain essential to confirming extent and legal effect.",
   "status": "working_interpretation",
   "titleref": "\u2014",
   "parent": null,
   "kids": [
    "A1",
    "A2"
   ],
   "evidence": [
    "EV-0006",
    "EV-0016",
    "EV-0063",
    "EV-0066",
    "EV-0080",
    "EV-0215"
   ],
   "catalogue": [
    "CE-2026-0143"
   ],
   "updated": "2026-12-19"
  },
  {
   "id": "mA1",
   "rec": "PL-0002",
   "model": "A1",
   "title": "Parcel A1 \u2014 the north wood",
   "desc": "A1 is the northern woodland within Parcel A (PL-0001). The family's corrected reconstruction is that this woodland was physically taken on 4 July 1955 (EV-0032, EV-0034), although the asserted legal scope of Order 14 was Parcel B only; the physical taking must not be confused with the land legally covered by the order. Later woodland title history runs through the 1961 deed (EV-0040) and title WA735527 (EV-0169), the transfer to Forest of Cardiff (EV-0136), and the part sale to Goldsworthy Homes (EV-0139, EV-0217). The original 1955 order, warrant, execution return and 1961 woodland deed remain to be compared.",
   "limits": "Compare the original 1955 order, warrant, execution return and 1961 woodland deed. Do not infer that A1 was included in Order 14 merely because the later account uses \u201cwhole farm\u201d.",
   "status": "working_interpretation",
   "titleref": "WA735527",
   "parent": "A",
   "kids": [],
   "evidence": [
    "EV-0032",
    "EV-0034",
    "EV-0040",
    "EV-0136",
    "EV-0139",
    "EV-0169",
    "EV-0217"
   ],
   "catalogue": [
    "CE-2026-0143"
   ],
   "updated": "2026-12-19"
  },
  {
   "id": "mA2",
   "rec": "PL-0003",
   "model": "A2",
   "title": "Parcel A2 \u2014 the house, buildings and garden",
   "desc": "A2 is the house part of Parcel A (PL-0001): the manor house (T\u0177 Mawr / Great House), its buildings and garden. The family's position is that Mary Williams occupied and asserted ownership independently, there was no tenancy of Parcel A, and A2 was not physically taken in the 4 July 1955 taking. Its story runs through the 1877 agreement (EV-0006), the reported 1928 last house-parcel rent payment (EV-0016) and Alfred Thomas's death in 1927 (EV-0284), the 1962 possession order (EV-0041), the 1969 conveyance (EV-0043), first registration WA240304 in February 1983 while Mary was living in the house (EV-0063, EV-0066, EV-0147), the 1987 Court of Appeal judgment (EV-0080), amalgamation into WA231076 (EV-0078) and the sale for housing (EV-0276). The original instruments and registration files remain essential to confirming extent and legal effect.",
   "limits": "The original 1877 instrument, 1928 evidence, 1955 order and execution return, 1962 pleadings/order and 1982\u201383 registration files must be examined. Do not infer that Frederick\u2019s Parcel B tenancy governed Mary\u2019s A2 occupation.",
   "status": "working_interpretation",
   "titleref": "WA240304 (1983), merged into WA231076 (2 Feb 1987)",
   "parent": "A",
   "kids": [],
   "evidence": [
    "EV-0006",
    "EV-0016",
    "EV-0041",
    "EV-0043",
    "EV-0063",
    "EV-0066",
    "EV-0078",
    "EV-0080",
    "EV-0147",
    "EV-0276",
    "EV-0284"
   ],
   "catalogue": [
    "CE-2026-0143"
   ],
   "updated": "2026-12-19"
  },
  {
   "id": "mB",
   "rec": "PL-0004",
   "model": "B",
   "title": "Parcel B \u2014 the eastern fields",
   "desc": "Parcel B is the eastern, right-hand agricultural fields, separate from the manor house parcel A (PL-0001). The 1916 Bute yearly agricultural tenancy (EV-0014), the May 1939 Western Ground Rents agreement and plan (EV-0023) and Frederick Buckler's 2 February 1949 agricultural tenancy (EV-0025) are associated with Parcel B only. The family's corrected reconstruction gives Order 14 (EV-0032, EV-0034) Parcel B as its asserted legal scope, distinct from the wider physical taking of 4 July 1955. Later history runs through title WA231076 (EV-0170), amalgamation with the house title in 1987 (EV-0078), the 1987 judgment (EV-0080) and the sale for housing (EV-0276). The 1939 agreement's signature, execution and consideration are disputed; neither forgery nor deliberate misrepresentation is established without the original.",
   "limits": "The 1939 agreement\u2019s attributed signature, execution, provenance and consideration/payment are disputed. The family's position is that there is a signature mismatch and non-payment; neither forgery nor deliberate misrepresentation is established without the original and corroborating evidence. The 1955 Order 14 is understood by the family to have had Parcel B as its legal scope.",
   "status": "working_interpretation",
   "titleref": "WA231076",
   "parent": null,
   "kids": [],
   "evidence": [
    "EV-0014",
    "EV-0023",
    "EV-0025",
    "EV-0032",
    "EV-0034",
    "EV-0078",
    "EV-0080",
    "EV-0170",
    "EV-0276"
   ],
   "catalogue": [
    "CE-2026-0143"
   ],
   "updated": "2026-12-19"
  },
  {
   "id": "mC",
   "rec": "PL-0005",
   "model": "C",
   "title": "Parcel C \u2014 the green south of the house",
   "desc": "Parcel C is the green south of the house, separate from Parcel A (PL-0001) \u2014 called A3 in some older chains \u2014 and not included in the 1939 Parcel B agreement. It was registered as village green VG41 on 16 June 1970 (EV-0044, EV-0263); that label belongs to 1970 and is not used for earlier periods. The family's corrected reconstruction places C among the land physically taken on 4 July 1955 (EV-0032, EV-0034), although the asserted legal scope of Order 14 was Parcel B only. Whether the Williams family held title or a possessory interest in C remains open; the VG41 application, map, notice and objection file is needed.",
   "limits": "Check the VG41 application and map, the 1955 order/warrant/return and relevant conveyances. Do not fold C into Parcel A or assume physical taking proves it was within the order.",
   "status": "working_interpretation",
   "titleref": "VG41 (village-green register unit, 1970)",
   "parent": null,
   "kids": [],
   "evidence": [
    "EV-0032",
    "EV-0034",
    "EV-0044",
    "EV-0263"
   ],
   "catalogue": [
    "CE-2026-0143"
   ],
   "updated": "2026-12-19"
  }
 ],
 "instruments": [
  {
   "id": "i1955",
   "kind": "Court order or judgment",
   "date": "Jul 1955 (order); 4 Jul 1955 (execution)",
   "chip": "Order scope: B \u00b7 physical taking: B + C + A1",
   "title": "Order 14: asserted legal scope Parcel B; physical taking extended beyond it",
   "party": "Western Ground Rents Ltd",
   "note": "Corrected family reconstruction: the order\u2019s legal scope was Parcel B only, while the physical taking on 4 July 1955 comprised Parcel B, Parcel C and the northern woodland (A1). The farmhouse and garden (A2) were not taken; Mary remained there asserting ownership. The order\u2019s phrase \u201cwhole farm\u201d was not geographically explained. This distinction must be tested against the original order, warrant, plan and execution return.",
   "src": [
    [
     "EV-0032",
     "/research/evidence/ev-0032-1955-order-14-possession-order/"
    ],
    [
     "EV-0034",
     "/research/evidence/ev-0034-writ-possession-execution-return-1955/"
    ],
    [
     "BP Properties Ltd v Buckler [1987] EWCA Civ 2",
     "/research/evidence/ev-0080-bp-properties-v-buckler-judgment/"
    ]
   ],
   "p": [
    "B",
    "C",
    "A1"
   ]
  },
  {
   "id": "i1959",
   "kind": "Letting, offer or licence",
   "date": "1958/59",
   "chip": "A2 \u00b7 house & yard",
   "title": "Offer to let the farmhouse, buildings and garden to Mary Williams (refused)",
   "party": "Western Ground Rents Ltd",
   "note": "The 1987 judgment records that she was \u201coffered a tenancy of the farmhouse and garden by Western Ground Rents but refused to accept it\u201d. The family\u2019s chain places this step on the green (A3). The 1959 offer and reply are not yet held.",
   "src": [
    [
     "BP Properties Ltd v Buckler [1987] EWCA Civ 2",
     "/research/evidence/ev-0080-bp-properties-v-buckler-judgment/"
    ]
   ],
   "p": [
    "A2"
   ]
  },
  {
   "id": "i1962",
   "kind": "Court order or judgment",
   "date": "11 Dec 1962",
   "chip": "A2 \u00b7 house & yard",
   "title": "Cardiff County Court possession order of the farmhouse, buildings and garden",
   "party": "Western Ground Rents Ltd",
   "note": "The Court of Appeal records that nothing was done before 1974 to enforce it. The 1969 conveyance to BP Pension Trust carried the benefit of this order.",
   "src": [
    [
     "EV-0041",
     "/research/evidence/ev-0041-cardiff-county-court-possession-order-1962/"
    ],
    [
     "EV-0043",
     "/research/evidence/ev-0043-wgr-bp-pension-trust-conveyance/"
    ],
    [
     "BP Properties Ltd v Buckler [1987] EWCA Civ 2",
     "/research/evidence/ev-0080-bp-properties-v-buckler-judgment/"
    ]
   ],
   "p": [
    "A2"
   ]
  },
  {
   "id": "i1965",
   "kind": "Letting, offer or licence",
   "date": "2 Mar 1965",
   "chip": "A2 \u00b7 house & yard",
   "title": "Offer of a weekly letting of the farmhouse to \u201cMrs Williams\u201d (not signed)",
   "party": "Western Ground Rents Ltd",
   "note": "The 1987 judgment (para 22) records that in March 1965 Western Ground Rents\u2019 agents \u201coffered Mrs Buckler a tenancy\u201d.",
   "src": [
    [
     "BP Properties Ltd v Buckler [1987] EWCA Civ 2",
     "/research/evidence/ev-0080-bp-properties-v-buckler-judgment/"
    ]
   ],
   "p": [
    "A2"
   ]
  },
  {
   "id": "i1974",
   "kind": "Letting, offer or licence",
   "date": "31 Oct 1974",
   "chip": "A2 \u00b7 house & yard",
   "title": "Licence letters offering permission to stay in the farmhouse rent-free (not accepted)",
   "party": "BP Pension Trust / BP Properties",
   "note": "The letters reached her solicitor on 4 Nov 1974. She did not accept them. The 1987 judgment treated them as a licence, so her possession after them was not counted towards the 12 years.",
   "src": [
    [
     "EV-0080",
     "/research/evidence/ev-0080-bp-properties-v-buckler-judgment/"
    ],
    [
     "BP Properties Ltd v Buckler [1987] EWCA Civ 2",
     "/research/evidence/ev-0080-bp-properties-v-buckler-judgment/"
    ]
   ],
   "p": [
    "A2"
   ]
  },
  {
   "id": "i1987",
   "kind": "Court order or judgment",
   "date": "31 Jul 1987",
   "chip": "A2 \u00b7 house & yard",
   "title": "Court of Appeal judgment, BP Properties Ltd v Buckler: possession of the farmhouse and garden",
   "party": "BP Properties Ltd",
   "note": "The appeal was limited to the farmhouse and garden. The judgment records BP\u2019s admission of adverse possession from 1965\u201367 until 31 Oct 1974 and treats the 1974 letters as a licence.",
   "src": [
    [
     "EV-0080",
     "/research/evidence/ev-0080-bp-properties-v-buckler-judgment/"
    ],
    [
     "BP Properties Ltd v Buckler [1987] EWCA Civ 2",
     "/research/evidence/ev-0080-bp-properties-v-buckler-judgment/"
    ]
   ],
   "p": [
    "A2"
   ]
  },
  {
   "id": "r1961",
   "kind": "Registration",
   "date": "29 Mar 1961",
   "chip": "A1 \u00b7 north wood",
   "title": "Deed between Western Ground Rents, South Western Brick & Tile and Cardiff City Corporation, recited on the woodland title WA735527",
   "party": "Cardiff City Corporation (named party) \u00b7 title WA735527",
   "note": "The deed and plan have not been inspected, so the rights created and the extent are not established. Cardiff City Corporation is a named party, not confirmed as freehold transferee.",
   "src": [
    [
     "EV-0040",
     "/research/evidence/ev-0040-1961-wgr-brick-tile-deed/"
    ],
    [
     "EV-0169",
     "/research/evidence/ev-0169-wa735527-title-register-september-2026/"
    ],
    [
     "GHF-E129",
     "/catalogue/?q=GHF-E129"
    ]
   ],
   "p": [
    "A1"
   ]
  },
  {
   "id": "r1983",
   "kind": "Registration",
   "date": "23 Feb 1983 (Form 1C application)",
   "chip": "A2 \u00b7 house & yard",
   "title": "First registration of the farmhouse, title WA240304, to BP Properties Ltd",
   "party": "BP Properties Ltd \u00b7 title WA240304",
   "note": "Mary was living in the house and died there on 26 Mar 1983, while the application was being examined. No conveyance from the occupiers and no notice to the occupier is on file. Registered on BP\u2019s paper title (the 1969 conveyance and the 1962 order).",
   "src": [
    [
     "EV-0063",
     "/research/evidence/ev-0063-hmlr-wa240304-item-11-form-1c/"
    ],
    [
     "EV-0066",
     "/research/evidence/ev-0066-hmlr-wa240304-item-10-register-1983/"
    ],
    [
     "EV-0147",
     "/research/evidence/ev-0147-hmlr-letter-ty-mawr-registration-history/"
    ]
   ],
   "p": [
    "A2"
   ]
  },
  {
   "id": "r1987",
   "kind": "Registration",
   "date": "2 Feb 1987",
   "chip": "A2 + B \u00b7 merged title",
   "title": "Amalgamation: WA240304 (the house) merged into WA231076 (the fields) while the appeal was running",
   "party": "BP Properties Ltd \u00b7 title WA240304 \u2192 WA231076",
   "note": "Both titles already stood in BP Properties\u2019 name, so no land changed hands.",
   "src": [
    [
     "EV-0078",
     "/research/evidence/ev-0078-1987-title-amalgamation-application-plan/"
    ]
   ],
   "p": [
    "A2",
    "B"
   ]
  },
  {
   "id": "r1993h",
   "kind": "Registration",
   "date": "1993\u201394",
   "chip": "A2 + B \u00b7 merged title",
   "title": "Sale of the merged title (house and fields) to Ideal Homes for housing",
   "party": "Ideal Homes (Wales) Ltd \u00b7 title WA231076",
   "note": "The 1994 excavation at Great House Farm was carried out on behalf of Ideal Homes Wales, which built Church View Close.",
   "src": [
    [
     "GHF-E148",
     "/catalogue/?q=GHF-E148"
    ],
    [
     "EV-0276",
     "/research/evidence/ev-0276-churchview-close-llandough-ideal-homes-persimmon-1994-1996/"
    ]
   ],
   "p": [
    "A2",
    "B"
   ]
  },
  {
   "id": "r1993w",
   "kind": "Registration",
   "date": "3 Dec 1993",
   "chip": "A1 \u00b7 north wood",
   "title": "Woodland title history: BP to Ideal Homes",
   "party": "Ideal Homes (Wales) Ltd \u00b7 title WA735527",
   "note": "Chain as reported in the woodland and land-transfer assessment.",
   "src": [],
   "p": [
    "A1"
   ]
  },
  {
   "id": "r1994",
   "kind": "Registration",
   "date": "10 Nov 1994 (proprietor entry 25 Nov 1994)",
   "chip": "A1 \u00b7 north wood",
   "title": "Transfer of the woodland to Forest of Cardiff under title WA735527",
   "party": "Forest of Cardiff \u00b7 title WA735527",
   "note": "The current register lists Forest of Cardiff as proprietor from 25 Nov 1994.",
   "src": [
    [
     "EV-0169",
     "/research/evidence/ev-0169-wa735527-title-register-september-2026/"
    ],
    [
     "EV-0136",
     "/research/evidence/ev-0136-forest-of-cardiff-woodland-transfer-1994/"
    ],
    [
     "GHF-E149",
     "/catalogue/?q=GHF-E149"
    ]
   ],
   "p": [
    "A1"
   ]
  },
  {
   "id": "r2005",
   "kind": "Registration",
   "date": "2005",
   "chip": "A1 \u00b7 north wood",
   "title": "Part of the woodland sold to Goldsworthy Homes and taken out of title WA735527",
   "party": "Goldsworthy Homes \u00b7 title WA735527 (part)",
   "note": "Forest of Cardiff accounts to 30 Jun 2006: \u201cSale of Land \u2014 Leckwith Road, Llandough \u00a320,000\u201d.",
   "src": [
    [
     "EV-0139",
     "/research/evidence/ev-0139-forest-cardiff-goldsworthy-transfer-excision/"
    ],
    [
     "EV-0217",
     "/research/evidence/ev-0217-forest-of-cardiff-accounts-2006-sale-of-land-leckwith-road/"
    ]
   ],
   "p": [
    "A1"
   ]
  },
  {
   "id": "i1916",
   "kind": "Letting, offer or licence",
   "date": "1916",
   "chip": "B \u00b7 the fields",
   "title": "Bute yearly agricultural tenancy to the Williams family, with plan",
   "party": "Bute Estate",
   "note": "The 1987 Court of Appeal judgment recounts the 1916 tenancy. Our case, prospective, not a finding: the Bute Estate could let only Parcel B.",
   "src": [
    [
     "EV-0014",
     "/research/evidence/ev-0014-bute-tenancy-john-williams-1916/"
    ],
    [
     "BP Properties Ltd v Buckler [1987] EWCA Civ 2",
     "/research/evidence/ev-0080-bp-properties-v-buckler-judgment/"
    ]
   ],
   "p": [
    "B"
   ]
  },
  {
   "id": "i1939",
   "kind": "Letting, offer or licence",
   "date": "May 1939",
   "chip": "B \u00b7 the fields",
   "title": "Western Ground Rents tenancy of land at Llandough to the family, with plan",
   "party": "Western Ground Rents Ltd",
   "note": "The tenancy plan shows Parcel B only.",
   "src": [
    [
     "EV-0023",
     "/research/evidence/ev-0023-1939-wgr-john-williams-tenancy-plan/"
    ]
   ],
   "p": [
    "B"
   ]
  },
  {
   "id": "i1949",
   "kind": "Letting, offer or licence",
   "date": "2 Feb 1949",
   "chip": "B \u00b7 eastern fields",
   "title": "Frederick Buckler\u2019s agricultural tenancy of Parcel B",
   "party": "Western Ground Rents Ltd",
   "note": "Corrected research position: Frederick\u2019s agricultural tenancy related to Parcel B only. It did not create a tenancy of Parcel A or make Mary Williams\u2019s independent occupation of the farmhouse and garden permissive. The original tenancy and termination papers remain to be checked.",
   "src": [
    [
     "BP Properties Ltd v Buckler [1987] EWCA Civ 2",
     "/research/evidence/ev-0080-bp-properties-v-buckler-judgment/"
    ]
   ],
   "p": [
    "B"
   ]
  },
  {
   "id": "r1982",
   "kind": "Registration",
   "date": "30 Nov 1982 (application)",
   "chip": "B \u00b7 the fields",
   "title": "Application to register title WA231076 (the fields) to BP Properties Ltd",
   "party": "BP Properties Ltd \u00b7 title WA231076",
   "note": "The application date is in HM Land Registry\u2019s file schedule.",
   "src": [
    [
     "EV-0170",
     "/research/evidence/ev-0170-wa231076-title-register-september-2026/"
    ]
   ],
   "p": [
    "B"
   ]
  },
  {
   "id": "r1970",
   "kind": "Registration",
   "date": "16 Jun 1970",
   "chip": "A3 \u00b7 the green",
   "title": "Village-green registration VG41 under the Commons Registration Act 1965",
   "party": "Glamorgan County Council (registration authority) \u00b7 title VG41",
   "note": "A commons-register entry, not an HM Land Registry title; registration alone did not vest the green in the authority. Objection periods ran to 31 Jul 1972 by public notice only. The VG41 file and map are outstanding.",
   "src": [
    [
     "EV-0044",
     "/research/evidence/ev-0044-vg41-village-green-registration-1970/"
    ],
    [
     "EV-0263",
     "/research/evidence/ev-0263-commons-registration-1965-publicity-glamorgan-notices-vg41/"
    ]
   ],
   "p": [
    "C"
   ]
  }
 ],
 "events": [
  {
   "date": "4 July 1955 (scope disputed)",
   "title": "Northern woodland physically taken in 1955; order scope disputed",
   "details": "The family\u2019s corrected reconstruction is that the northern woodland (A1) was physically taken on 4 July 1955, although the legal scope of Order 14 was Parcel B only. The order\u2019s phrase \u201cwhole farm\u201d must be read against the 1916 definition and the reported 1928 change arising from the 1877 agreement term. The original order, warrant, execution return and 1961 woodland deed must be compared.",
   "type": "possession / parcel-scope question",
   "status": "Family\u2019s corrected reconstruction; original order and execution records required",
   "evs": [
    "EV-0032",
    "EV-0034"
   ],
   "path": "/research/missing-records/mr-0008/",
   "p": "A1"
  },
  {
   "date": "14 December 1927; report dated 27 December 1927",
   "title": "Alfred Thomas dies; Corporation bequest report and 1928 payment require reconciliation",
   "details": "The Dictionary of Welsh Biography dates Alfred Thomas, 1st Baron Pontypridd\u2019s death to 14 December 1927; it identifies him as Daniel Thomas\u2019s son and records that he died unmarried. A secondary transcription of a 27 December 1927 newspaper report describes the \u201cunofficial report\u201d that the \u201cbulk of his property\u201d was left unconditionally to Cardiff Corporation and citizens. The original newspaper, will and grant have not been inspected. A separate research note cites a reported grant date of 8 March 1928 and London Gazette notice of 30 March 1928, p.2387; these details remain leads until the grant and Gazette entry are checked. The report does not identify the assets, and nothing currently establishes that Alfred\u2019s estate included the Llandough house parcel. Equally, the absence of a located Llandough transfer does not prove that nothing passed to Cardiff Corporation. The 23 February 1905 Bute conveyance to Cardiff Corporation, separately listed in the WA231076 file, is a competing title-chain lead that must be inspected alongside any Thomas estate transfer.",
   "type": "probate / title-chain research lead",
   "status": "Death date and identity supported by the Dictionary of Welsh Biography; 1927 Cardiff Corporation bequest is an unofficial secondary report; grant reference is not yet verified; any Llandough land effect unknown.",
   "evs": [
    "EV-0284"
   ],
   "path": "/research/evidence/ev-0284-alfred-thomas-lord-pontypridd-son-of-daniel-thomas-of-the-llandough-lime-works-die/",
   "p": "A2"
  },
  {
   "date": "1928 (family account)",
   "title": "Mary recalls a 1928 final rent payment attributed to Alfred Thomas",
   "details": "Mary (Nancy) Williams\u2019s c.1974 statement records that when quarry machinery was removed in 1928, the last rent payment was made \u201cto Alfred Thomas the son of Daniel Thomas\u201d; she states that her father made it, the rent was about \u00a34 per annum, and she saw the receipt. Alfred had died on 14 December 1927, so the statement does not establish a personal payment to him while alive in 1928. Possible explanations include payment to his estate, executor or authorised agent, a receipt continuing to use Alfred\u2019s name, or a remembered date/payee error; none is proved. The receipt is not located. The 10 November 1925 sale catalogue for Llandough Quarry plant and tramlines (Glamorgan Archives DSA/12/4888) and the 1927 obituary wording that the limeworks were carried on by Alfred and then given up are separate chronology leads; a sale listing does not prove the machinery-removal date. The Court of Appeal\u2019s later recital of rent arrears and a 1953 payment must be mapped to the relevant tenancy/parcel before treating it as inconsistent with Mary\u2019s house-parcel recollection. The 1877 instrument, receipt, estate/rent accounts, and exact parcel extent remain to be verified.",
   "type": "tenure / family testimony",
   "status": "Family testimony; underlying receipt not located; remembered date/payee conflicts with Alfred Thomas\u2019s independently recorded death on 14 December 1927; actual payee and parcel remain unresolved.",
   "evs": [
    "EV-0016",
    "EV-0006"
   ],
   "path": "/research/missing-records/mr-0004/",
   "p": "A2"
  },
  {
   "date": "Early 1950s (exact death date unknown)",
   "title": "John Williams\u2019s death date must be established before linking it to the 1949\u201352 sequence",
   "details": "The current John Williams research page records that he was still alive and very ill in the early 1950s, but his date of death has not been established and a death certificate has not yet been obtained. Mary\u2019s later account places her continued occupation after his death. The possibility that the timing of his death relates to the 1949 surrender/regrant, missing papers around 1950\u201352, or later possession steps is a research hypothesis until the death record and underlying documents are checked.",
   "type": "family chronology / unresolved date",
   "status": "Death date unknown; do not infer a connection from proximity alone",
   "evs": [],
   "path": "/research/john-williams/",
   "p": "A2"
  },
  {
   "date": "May 1939",
   "title": "WGR\u2013John Williams tenancy plan depicts the fields",
   "details": "The extant research catalogue describes the 1939 plan as depicting the eastern fields (working Parcel B) and not the house parcel. The family\u2019s hypothesis is that the agreement may have been used to recast occupation as permissive and could have been invalid; that possibility must be tested against the original agreement, plan and surrounding correspondence.",
   "type": "agreement / plan",
   "status": "Plan described in the catalogue; authenticity and legal effect remain to be tested",
   "evs": [
    "EV-0023",
    "EV-0025"
   ],
   "path": "/research/missing-records/mr-0005/",
   "p": "B"
  },
  {
   "date": "2 February 1949",
   "title": "Surrender and re-grant of the agricultural tenancy",
   "details": "Frederick Buckler\u2019s 2 February 1949 agricultural tenancy is placed on Parcel B only, consistently with the separate 1939 Parcel B plan. It does not establish a tenancy of Parcel A or affect Mary\u2019s independent occupation and ownership position in A2. Separate 1949 attempts to make Mary\u2019s occupation permissive are said by the family to have failed and must be assessed on their own documents.",
   "type": "tenancy / parcel-scope question",
   "status": "Family\u2019s corrected parcel allocation; original tenancy/termination papers and 1949 correspondence required",
   "evs": [
    "EV-0023"
   ],
   "path": "/research/frederick-buckler/",
   "p": "B"
  },
  {
   "date": "June 1950\u2013c.1952 (reported)",
   "title": "Missing title papers and the later letting decision",
   "details": "Mary\u2019s account reports that title or farm papers went missing from a blanket box around this period; a lodger was said to have taken them at Mr Knapp\u2019s request, which is uncorroborated testimony. The later court history records agents deciding not to proceed with Frederick\u2019s letting in 1952. The underlying papers and any written termination notice have not been inspected, so the exact sequence and causal relationship remain open.",
   "type": "missing document / tenancy administration",
   "status": "Family account and later court history; primary papers required",
   "evs": [],
   "path": "/research/frederick-buckler/",
   "p": "B"
  },
  {
   "date": "May 1951 (12 years after May 1939; arithmetic only)",
   "title": "Test the proposed 12-year trigger against the actual tenancy documents",
   "details": "The calendar interval from the May 1939 agreement reaches twelve years in May 1951. The hypothesis is that WGR used this point to end or decline to renew an arrangement and then pursue possession. No termination document establishing that trigger has been inspected here; the later 1952 letting decision is near enough to investigate but does not prove the theory.",
   "type": "limitation-period research hypothesis",
   "status": "Date arithmetic only; no demonstrated causal link",
   "evs": [
    "EV-0023"
   ],
   "path": "/research/frederick-buckler/",
   "p": "B"
  },
  {
   "date": "4 July 1955 (scope disputed)",
   "title": "Order 14: Parcel B legal scope; wider physical taking on 4 July 1955",
   "details": "The family\u2019s corrected reconstruction distinguishes the legal scope of WGR\u2019s 1955 Order 14, understood as Parcel B only, from the physical taking on 4 July 1955, said to comprise Parcel B, Parcel C and the northern woodland (A1). The farmhouse and garden (A2) were not taken and remained occupied by Mary asserting ownership. The words \u201cwhole farm\u201d in the order were not geographically explained and must be read against the 1916 meaning and the reported 1928 change under the 1877 agreement. The original order, warrant, plan and execution return are required to test this reconstruction.",
   "type": "court / parcel-scope question",
   "status": "Corrected family reconstruction; primary instruments and execution return still to be examined",
   "evs": [
    "EV-0032",
    "EV-0034",
    "EV-0080"
   ],
   "path": "/research/missing-records/mr-0008/",
   "p": "B"
  },
  {
   "date": "16 June 1970",
   "title": "Green south of the house registered as VG41",
   "details": "The green is treated in the current parcel model as separate Parcel C, not part of Parcel A. Whether Williams held title or a possessory interest in C remains open. The VG41 application, map, notice and objection file is needed to determine what was registered and on what basis.",
   "type": "registration / open ownership question",
   "status": "Registration date recited; underlying application file not yet inspected",
   "evs": [],
   "path": "/research/missing-records/mr-0017/",
   "p": "C"
  }
 ]
};
