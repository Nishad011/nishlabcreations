/* ============================================================
   NISHLAB course projects  (edit this file to add projects)
   ------------------------------------------------------------
   1. Put the STEP / IGES file (or a .mesh + .jpg pair) in the /models/ folder, e.g. models/bell-roller.step
   2. Add a line under the course it belongs to:
        {title:"Bell Roller Assembly", desc:"Assembly of 7 parts built in Day 12.",
         model:"/models/bell-roller.step", tags:["SolidWorks","Assembly"]},
   Course keys:  autocad-professional, solidworks-professional, catia-v5-professional,
                 creo-parametric, fusion-360, ansys-workbench-professional, keyshot,
                 python-for-engineers, advanced-excel-vba-for-engineers,
                 interview-resume-and-portfolio-preparation
   A drawing, report or sheet can be a .png or .jpg in /models/ instead of a 3D file.
   A course with no projects shows "coming soon" slots.
   Tip: keep each file under about 15 MB so it loads fast on phones.
   ============================================================ */
window.NISHLAB_PROJECTS={
  "autocad-professional":[
    {title:"Rigid Flange Coupling", desc:"Two flanges, shaft and M12 bolts modelled as solids and assembled.", model:"/models/acad_flange_coupling.mesh", tags:["AutoCAD", "3D modelling", "Course sample"]},
    {title:"Flange Drawing Sheet", desc:"Dimensioned sheet with section view, keyway, bolt circle and title block.", model:"/models/acad_flange_drawing.png", tags:["AutoCAD", "2D drafting", "Course sample"]},
    {title:"Knuckle Joint", desc:"Fork, eye, pin and collar built from a classic machine drawing exercise.", model:"/models/acad_knuckle_joint.mesh", tags:["AutoCAD", "3D modelling", "Course sample"]}
  ],
  "solidworks-professional":[
    {title:"Raspberry Pi 5 Enclosure Assembly", desc:"Enclosure assembly built around a Raspberry Pi 5 board, with port cut-outs, vents and fasteners.", model:"/models/assem4.mesh", tags:["SolidWorks","Assembly"]},
    {title:"Raspberry Pi 5 Board Model", desc:"Detailed Raspberry Pi 5 board model with connectors and GPIO header.", model:"/models/raspberry_pi_5.mesh", tags:["SolidWorks","Part modelling"]},
    {title:"Raspberry Pi Enclosure", desc:"Enclosure shell with cut-outs and ventilation for the Pi 5.", model:"/models/raspberry_pi_enclosure.mesh", tags:["SolidWorks","Enclosure"]},
    {title:"Sheet Metal Enclosure", desc:"Folded sheet-metal box with cut-outs and mounting holes.", model:"/models/sheet_metal_enclosure.mesh", tags:["SolidWorks","Sheet metal"]},
    {title:"Sheet Metal Panel", desc:"Sheet-metal panel with flanges, slots and mounting holes.", model:"/models/4_3.mesh", tags:["SolidWorks","Sheet metal"]},
    {title:"Rear Shock Kit", desc:"Coil-over rear shock assembly with spring, body and end mounts.", model:"/models/rear_shock_kit.mesh", tags:["SolidWorks","Assembly"]},
    {title:"Tubular Chassis", desc:"Tubular frame model.", model:"/models/chassis.mesh", tags:["SolidWorks","Frame"]},
    {title:"Truss Frame", desc:"Triangulated truss frame with a tapered rear section.", model:"/models/final_test_1.mesh", tags:["SolidWorks","Weldments"]},
    {title:"Weldment Staircase", desc:"Access staircase with railing built from structural members.", model:"/models/weldments.mesh", tags:["SolidWorks","Weldments"]},
    {title:"E-Bike Concept", desc:"Two-wheel e-bike concept with spoked wheels, frame and steering column.", model:"/models/e_bike.mesh", tags:["SolidWorks","Surface and solid"]},
    {title:"Tensegrity Table", desc:"Table whose top and base are held apart by tension cables.", model:"/models/tensegrity_table.mesh", tags:["SolidWorks","Assembly"]},
    {title:"Surface Model", desc:"Free-form surface model.", model:"/models/surface_model.mesh", tags:["SolidWorks","Surfacing"]},
    {title:"Clamp and Cylinder Mechanism", desc:"Multi-part mechanism with clamp rings, cylinders and brackets.", model:"/models/model_2_10.mesh", tags:["SolidWorks","Assembly"]},
    {title:"Plate and Rod Assembly", desc:"Assembly of plates, rods and fasteners.", model:"/models/dddd_model.mesh", tags:["SolidWorks","Assembly"]},
    {title:"DigiMuscle Assembly", desc:"Multi-part assembly with a moulded outer body and fittings.", model:"/models/digimuscle_assembly.mesh", tags:["SolidWorks","Product design"]}
  ],
  "catia-v5-professional":[
    {title:"Slider-Crank Mechanism", desc:"Crank, rod and piston in a cut-open cylinder, ready for a DMU Kinematics study.", model:"/models/catia_slider_crank.mesh", tags:["CATIA V5", "DMU Kinematics", "Course sample"]},
    {title:"Sheet Metal Motor Bracket", desc:"Bent bracket with flanges, slots and a motor mounting pattern.", model:"/models/catia_sheet_metal_bracket.mesh", tags:["CATIA V5", "Sheetmetal", "Course sample"]},
    {title:"Wire Harness Branch", desc:"Six-wire harness that splits to three connectors, with sleeve, ties and clip.", model:"/models/catia_wire_harness.mesh", tags:["CATIA V5", "Harness", "Course sample"]}
  ],
  "creo-parametric":[
    {title:"Bearing Pedestal", desc:"Machined housing with ribs, bronze bush, shaft and mounting bolts.", model:"/models/creo_bearing_pedestal.mesh", tags:["Creo", "Assembly", "Course sample"]},
    {title:"Flange Family Table", desc:"Three flange sizes driven from one model with a family table.", model:"/models/creo_flange_family.mesh", tags:["Creo", "Family table", "Course sample"]},
    {title:"Sheet Metal Control Box", desc:"Vented box with lid, mounting flanges and a circuit board inside.", model:"/models/creo_control_box.mesh", tags:["Creo", "Sheet metal", "Course sample"]}
  ],
  "fusion-360":[
    {title:"Pocket Milling Set-up", desc:"Part held in a vice with the pocket toolpath and cutter in position.", model:"/models/fusion_cam_pocket.mesh", tags:["Fusion 360", "CAM", "Course sample"]},
    {title:"Robot Gripper", desc:"Two-finger parallel gripper with link arms and pivot pins.", model:"/models/fusion_robot_gripper.mesh", tags:["Fusion 360", "Joints", "Course sample"]},
    {title:"Folding Phone Stand", desc:"Product design with a hinged arm, cradle and cable slot.", model:"/models/fusion_phone_stand.mesh", tags:["Fusion 360", "Product design", "Course sample"]}
  ],
  "ansys-workbench-professional":[
    {title:"Propeller and Fluid Domain", desc:"Propeller inside its fluid domain, the geometry set-up used before CFD meshing.", model:"/models/propeller_fluid.mesh", tags:["ANSYS","Geometry for CFD"]}
  ],
  "keyshot":[
    {title:"Cosmetics Infill Tray", desc:"Product tray model prepared for rendering.", model:"/models/huda_beauty_c2_infill.mesh", tags:["KeyShot","Product model"]}
  ],
  "python-for-engineers":[
    {title:"Flange Batch from a Table", desc:"Six flange sizes generated by one Python script from a table of dimensions.", model:"/models/python_flange_batch.mesh", tags:["Python", "CAD automation", "Course sample"]},
    {title:"Beam Check Report", desc:"Bending moment and deflection by script, compared with the hand formula.", model:"/models/python_beam_report.png", tags:["Python", "NumPy", "Course sample"]},
    {title:"Shaft Inspection Dashboard", desc:"Reads measurements, checks limits and reports Cp and Cpk.", model:"/models/python_inspection.png", tags:["Python", "Pandas", "Course sample"]}
  ],
  "advanced-excel-vba-for-engineers":[
    {title:"BOM Costing Dashboard", desc:"Part list with quantity, rate, total cost and a cost breakdown chart.", model:"/models/excel_bom_dashboard.png", tags:["Excel", "Dashboard", "Course sample"]},
    {title:"Inventory Tracker", desc:"Stock list that flags items at or below the reorder level.", model:"/models/excel_inventory_tracker.png", tags:["Excel", "Formulas", "Course sample"]},
    {title:"Job Entry UserForm", desc:"VBA form that checks each entry before it is saved to the register.", model:"/models/excel_userform.png", tags:["VBA", "UserForm", "Course sample"]}
  ],
  "interview-resume-and-portfolio-preparation":[
    {title:"Engineer Resume", desc:"One-page, ATS-friendly resume built around your projects.", model:"/models/career_resume.png", tags:["Career", "Resume", "Course sample"]},
    {title:"Design Portfolio Page", desc:"Portfolio layout that shows your best models with short notes.", model:"/models/career_portfolio.png", tags:["Career", "Portfolio", "Course sample"]},
    {title:"Mock Interview Scorecard", desc:"Scores by topic, with clear points to work on next.", model:"/models/career_interview.png", tags:["Career", "Interview", "Course sample"]}
  ]
};
