
const { Charity, Project ,User} = require("../models");
const { Op } = require("sequelize");
const registerCharity = async (req, res) => {
  try {
    const { name, description, category, location, projects } = req.body;

    if (!name || !description || !projects || projects.length === 0) {
      return res.status(400).json({ message: "Invalid data" });
    }

    const UserId = req.user.id;

    // CHECK: same user same charity name
    const existingCharity = await Charity.findOne({
      where: {
        name,
        UserId
      }
    });

    if (existingCharity) {
      return res.status(409).json({
        message: "You have already registered a charity with this name"
      });
    }

    //create charity
    const charity = await Charity.create({
      name,
      description,
      category,
      location,
      UserId,
      status: "pending"
    });

    //create projects
    const projectData = projects.map(p => ({
      title: p.title,
      description: p.description,
      goalAmount: p.goalAmount,
      CharityId: charity.id
    }));

    await Project.bulkCreate(projectData);

    res.status(201).json({
      message: "Charity submitted for approval",
      charityId: charity.id
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};


// Admin Approve/Reject
const updateCharityStatus = async (req,res)=>{
    try{
        const { id } = req.params;
        const { status } = req.body; // APPROVED/REJECTED

        const charity = await Charity.findByPk(id);
        if(!charity) return res.status(404).json({ success:false, message:"Charity not found" });

        charity.status = status;
        await charity.save();

        res.json({ success:true, charity });
    }catch(err){
        console.error(err);
        res.status(500).json({ success:false, message:"Server error" });
    }
}
const getMyCharities = async (req, res) => {
    try {
        const userId = req.user.id; // 

        const charities = await Charity.findAll({
            where: { userId } // sirf logged-in user ki charities
        });

        res.status(200).json({
            success: true,
            charities
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Server error" });
    }
};
const getCharityById = async (req, res) => {
  try {
    const charity = await Charity.findOne({
      where: {
        id: req.params.id,
        userId: req.user.id   //ownership check
      },
      include: [Project]
    });

    if (!charity) {
      return res.status(404).json({ message: "Charity not found" });
    }

    res.json({ charity });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

// UPDATE CHARITY by id
const updateCharityById = async (req, res) => {
  try {
    const { name, description } = req.body;

    const charity = await Charity.findOne({
      where: {
        id: req.params.id,
        userId: req.user.id
      }
    });

    if (!charity) {
      return res.status(404).json({ message: "Charity not found" });
    }

    //approved charity cannot be edited
    if (charity.status === "approved") {
      return res.status(403).json({
        message: "Approved charity cannot be edited"
      });
    }

    charity.name = name || charity.name;
    charity.description = description || charity.description;
    charity.status = "pending"; // re-approval required

    await charity.save();

    res.json({ message: "Charity updated successfully" });

  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};
// Get Approved Charities (public)
const getApprovedCharities = async (req,res)=>{
    try {
        const { name, category, location } = req.query;
        console.log("check",req.query);
        const where = { status: "APPROVED" }; // only approved charities
        if (name) where.name = { [Op.like]: `%${name}%` };
        if (category) where.category = category;
        if (location) where.location = { [Op.like]: `%${location}%` };

        const charities = await Charity.findAll({
            where,
            include: [
                {
                    model: Project,  // include all projects for each charity
                    attributes: ["id", "title", "description", "goalAmount", "collectedAmount", "isDefault"]
                }
            ],
            order: [["id", "ASC"]]
        });
        console.log("test",charities);
        res.json({ charities });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Something went wrong" });
    }
}

//get charity details for donation page
const getCharityDetailsForDonation = async (req, res) => {

  try {
    const { charityId } = req.params;
   
    // 1charityId missing
    if (!charityId) {
      return res.status(400).json({
        success: false,
        code: "CHARITY_ID_REQUIRED",
        message: "charityId is required"
      });
    }
   // ONLY APPROVED CHARITY
    const charity = await Charity.findOne({
      where: {
        id: charityId,
        status: "approved"   
      },
      attributes: [
        "id",
        "name",
        "description",
        "category",
        "location",
        "status"
      ],
      include: [
        {
          model: Project,
          attributes: [
            "id",
            "title",
            "description",
            "goalAmount",
            "collectedAmount",
          ]
        }
      ]
    });

    // charity not found OR not approved
    if (!charity) {
      return res.status(403).json({
        success: false,
        code: "CHARITY_NOT_APPROVED",
        message: "This charity is not approved for donations"
      });
    }

    // ORPHAN CHARITY (approved but no projects)
    if (!charity.Projects || charity.Projects.length === 0) {
      return res.status(200).json({
        success: true,
        orphan: true,
        message: "No active projects available for this charity",
        charity: {
          id: charity.id,
          name: charity.name,
          description: charity.description,
          category: charity.category,
          location: charity.location
        },
        Projects: []
      });
    }

    //  NORMAL CASE
    return res.status(200).json({
      success: true,
      orphan: false,
      ...charity.toJSON()
    });

  } catch (error) {
    console.error("Donate details error:", error);
    return res.status(500).json({
      success: false,
      code: "SERVER_ERROR",
      message: "Internal server error"
    });
  }

};
const updateMyCharity = async (req, res) => {
  const t = await Charity.sequelize.transaction(); 
  try {
    const { name, description, projects } = req.body;
    if (!name || !description || !projects) {
      return res.status(400).json({
        message: "Name, description and projects are required"
      });
    }
    if (!Array.isArray(projects) || projects.length === 0) {
      return res.status(400).json({
        message: "At least one project is required"
      });
    }

    const charity = await Charity.findByPk(req.params.id, { transaction: t });

    if (!charity) {
      await t.rollback();
      return res.status(404).json({ message: "Charity not found" });
    }

    if (charity.status === "APPROVED") {
      await t.rollback();
      return res.status(403).json({
        message: "Approved charity cannot be edited"
      });
    }

    // get all existing projects for this charity
    const existingProjects = await Project.findAll({
      where: { CharityId: charity.id },
      transaction: t
    });

    // IDs of incoming projects (only existing ones)
    const incomingIds = projects.filter(p => p.id).map(p => p.id.toString());

    // delete projects that exist in DB but not in incoming array
    const projectsToDelete = existingProjects
      .filter(p => !incomingIds.includes(p.id.toString()))
      .map(p => p.id);

    if (projectsToDelete.length > 0) {
      await Project.destroy({ where: { id: projectsToDelete }, transaction: t });
    }

    // update existing / create new
    for (const p of projects) {
      if (p.id) {
        // update existing
        await Project.update(
          {
            title: p.title,
            description: p.description,
            goalAmount: p.goalAmount
          },
          { where: { id: p.id }, transaction: t }
        );
      } else {
        // create new
        await Project.create(
          {
            title: p.title,
            description: p.description,
            goalAmount: p.goalAmount,
            CharityId: charity.id //correct FK
          },
          { transaction: t }
        );
      }
    }

    // update charity info
    charity.name = name;
    charity.description = description;
    await charity.save({ transaction: t });

    await t.commit(); // commit everything
    res.json({ message: "Charity updated successfully" });
  } catch (err) {
    console.error(err);
    await t.rollback(); // rollback everything on error
    res.status(500).json({ message: "Server error" });
  }
};
module.exports = { registerCharity, getApprovedCharities, updateCharityStatus,getMyCharities,updateCharityById,getCharityById,getCharityDetailsForDonation ,updateMyCharity};