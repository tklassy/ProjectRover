window.ROVER_CHECKLIST = [
  {
    "id": "B01",
    "phase": 1,
    "title": "Define the drive module",
    "outcome": "Choose a defensible first drive module.",
    "acceptance": "Measure the envelope and normal load, compare wheel/axle fit and motor ratings, then save the dimensioned sketch and selection note. M-01, M-02.",
    "status": "Ready to plan",
    "evidence": "",
    "date": ""
  },
  {
    "id": "B02",
    "phase": 1,
    "title": "Instrument one wheel",
    "outcome": "See commanded and measured movement on one wheel.",
    "acceptance": "Mount the wheel on a restrained fixture. Exercise both directions and stop. Capture command, encoder, current and configuration. M-01, P-01.",
    "status": "Proposed",
    "evidence": "",
    "date": ""
  },
  {
    "id": "B03",
    "phase": 1,
    "title": "Verify command-loss stop",
    "outcome": "Lose the link without continuing to drive.",
    "acceptance": "Define timeout and deliberate recovery, interrupt valid commands and save observed stop and fault traces. S-01.",
    "status": "Proposed",
    "evidence": "",
    "date": ""
  },
  {
    "id": "B04",
    "phase": 1,
    "title": "Measure logic-rail stability",
    "outcome": "Keep diagnostic/control electronics alive during a drive transition.",
    "acceptance": "Record the chosen regulated rails, instrument expected transitions and compare resets or droop with acceptance limits set before test. P-01.",
    "status": "Proposed",
    "evidence": "",
    "date": ""
  },
  {
    "id": "B05",
    "phase": 1,
    "title": "Drive the loaded 6×6",
    "outcome": "Deliver a tray load across a marked level route.",
    "acceptance": "Integrate one side, then six wheels. Run forward, reverse and turns, record load and stops and check the tray. M-01.",
    "status": "Proposed",
    "evidence": "",
    "date": ""
  },
  {
    "id": "B06",
    "phase": 1,
    "title": "Characterize curb traversal",
    "outcome": "Know what obstacle the current chassis can cross.",
    "acceptance": "Measure ledge profiles and increase height under supervision. Record the largest tested safe outcome and failure conditions. M-02, S-01.",
    "status": "Proposed",
    "evidence": "",
    "date": ""
  },
  {
    "id": "B07",
    "phase": 2,
    "title": "Reach a named station",
    "outcome": "Travel to a named station and report arrival.",
    "acceptance": "Map the test area, repeat a station run and compare endpoint with a physical reference. N-01.",
    "status": "Proposed",
    "evidence": "",
    "date": ""
  },
  {
    "id": "B08",
    "phase": 2,
    "title": "Handle a blocked route",
    "outcome": "Stop or replan when the route is blocked.",
    "acceptance": "Exercise a blocked path and controlled sensor events. Log action, reason, final state and assistance request. N-02, S-01.",
    "status": "Proposed",
    "evidence": "",
    "date": ""
  },
  {
    "id": "B09",
    "phase": 2,
    "title": "Align and verify docking",
    "outcome": "Return and seat reliably, with truthful charging status.",
    "acceptance": "Test approach, alignment and bounded retry passively. After compatibility review, verify a separate charging signal/current. D-01.",
    "status": "Proposed",
    "evidence": "",
    "date": ""
  },
  {
    "id": "B10",
    "phase": 3,
    "title": "Grip a known object",
    "outcome": "Move a known can or tool into the tray.",
    "acceptance": "Fit the gripper, define limits and run repeated known-pose pickups at stated reach and object mass. A-01, A-02.",
    "status": "Proposed",
    "evidence": "",
    "date": ""
  },
  {
    "id": "B11",
    "phase": 4,
    "title": "Retrieve an item autonomously",
    "outcome": "Retrieve an item or report a failed grasp.",
    "acceptance": "Detect the marked pickup, plan motion, check possession and test a deliberate miss. A-03.",
    "status": "Proposed",
    "evidence": "",
    "date": ""
  },
  {
    "id": "B12",
    "phase": 4,
    "title": "Retrieve from an appliance",
    "outcome": "Return a drink from a suitable known appliance.",
    "acceptance": "Measure handle and door force, prove smaller fixtures first, record opening, pickup and closure separately. A-04.",
    "status": "Proposed",
    "evidence": "",
    "date": ""
  },
  {
    "id": "B13",
    "phase": 5,
    "title": "Sample a named room",
    "outcome": "Compare a room reading with a reference at a known place and time.",
    "acceptance": "Instrument the sensor tray, observe settling, save station, timestamp and reference conditions. E-01.",
    "status": "Proposed",
    "evidence": "",
    "date": ""
  },
  {
    "id": "B14",
    "phase": 5,
    "title": "Report a Home Assistant job",
    "outcome": "Request a job and see its actual outcome.",
    "acceptance": "Define request/result events. Exercise success, blocked and cancel flows. Save matching job IDs and notifications. I-01.",
    "status": "Proposed",
    "evidence": "",
    "date": ""
  }
];
