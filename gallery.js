"use strict";

const views = {
  platform: ["Rolling platform", "rover-concept.png", "Annotated chassis with LiDAR position, arm mount, cargo tray and articulated drive.", "Six driven wheels and a removable tray give the base a useful first job. Proposed wheel diameter is 8–10 in. Chassis envelope, suspension geometry and gearing await a measured load and bench trials."],
  control: ["Controller architecture", "control-architecture.png", "Architecture drawing separating high-level planning from local embedded control.", "The proposed Raspberry Pi 5 handles mapping, perception and task state. The ESP32 handles encoder feedback, drive regulation and local faults. The rover should stop locally if fresh commands stop arriving."],
  arm: ["Robotic arm", "arm-concept.png", "Illustrative articulated arm with gripper, wrist camera and optional vertical travel.", "Manual pickups at a known station come before autonomous retrieval. Evaluate a padded gripper with object mass, reach, pose and base stability recorded together."],
  console: ["Operator console", "operator-console.png", "Proposed operator console layout with sample status and controls.", "The console would expose manual drive, job state, telemetry and a reason for any stop. The displayed values illustrate the interface. Physical telemetry is pending."],
  budget: ["Estimated budget", "budget-ranges.png", "Chart showing historical low and high estimated costs grouped by subsystem.", "The 14 historical line items total $1,200–$2,230 for the full concept. The estimate assumes existing Ryobi batteries and a 3D printer. A dated Phase 1 bill of materials and one-wheel bench decision come before a full drivetrain purchase."],
  layout: ["Chassis layout", "original-chassis-plan.png", "Top view showing six wheels and the proposed areas for cargo, battery and compute, and arm mounting.", "A removable tray sits behind a low-mounted battery and compute bay. The forward area reserves room for the arm, sensors and a possible vertical carriage. Final dimensions depend on the measured load and wheel geometry."],
  power: ["Power distribution", "original-power-distribution.png", "Proposed pack distribution branches through protection into separate motor, arm and logic rails.", "The removable 18 V pack would feed protected motor, arm and logic branches. Converter ratings, current limits and the arm voltage depend on the selected components. Charging is a separate design decision."],
  dock: ["Docking interface", "original-dock-interface.png", "Top view of a rover approaching a marked dock with a mechanical funnel, alignment magnets and spring contacts.", "The funnel and magnets are intended to guide and retain the rover. Separate contacts would make the electrical connection. A docking trial must distinguish seating from charger compatibility and verified charge current."],
  tasks: ["Task engine", "original-task-engine.png", "Flow from operator and home automation commands to queued actions and verification of completion or recovery.", "The proposed task manager accepts phone, web, scheduled and Home Assistant requests. It coordinates navigation, handling and reporting, then verifies the result, retries within limits or requests assistance."]
};

document.querySelectorAll("[data-view]").forEach(button => {
  button.addEventListener("click", () => {
    const [name, file, alt, copy] = views[button.dataset.view];
    const source = "assets/" + file;
    document.querySelectorAll("[data-view]").forEach(item => {
      item.classList.toggle("selected", item === button);
      item.setAttribute("aria-pressed", String(item === button));
    });
    const image = document.querySelector("#view-image");
    image.src = source;
    image.alt = alt;
    document.querySelector("#view-name").textContent = name;
    document.querySelector("#view-copy").textContent = copy;
    document.querySelector("#view-link").href = source;
    document.querySelector("#view-open").href = source;
  });
});
