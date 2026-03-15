const AuthUser = require("../models/authUser");
var moment = require("moment");
var jwt = require("jsonwebtoken");
const mongoose = require("mongoose");

// 1- get nested objects inside an array
// 2- add nested object inside an array
// 3- delete nested object inside an array

// 4- update nested object inside an array

//   /home
//    done
const user_index_get = async (req, res) => {
  try {
    const decoded = jwt.verify(req.cookies.jwt, process.env.JWT_SECRET_KEY);
    const user = await AuthUser.findOne({ _id: decoded.id });
    const totalUsers = await AuthUser.countDocuments();

    // Statistics
    const totalCustomers = user.customerInfo.length;
    
    // Calculate Total Users (Admins)
    const totalUsersCount = await AuthUser.countDocuments();

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const customersToday = user.customerInfo.filter(
      (c) => c.createdAt >= startOfToday
    ).length;

    res.render("index", {
      arr: user.customerInfo,
      moment: moment,
      stats: { totalCustomers, customersToday, totalUsers: totalUsersCount },
    });
  } catch (err) {
    console.log(err);
    res.redirect("/login");
  }
};

// done
const user_post = (req, res) => {
  const decoded = jwt.verify(req.cookies.jwt, process.env.JWT_SECRET_KEY);
  console.log("========================================");
  console.log(req.body);

  // Manual check for critical fields
  if (!req.body.firstName || !req.body.lastName || !req.body.email) {
    console.log("Validation Failed: Missing required fields");
    return res.redirect("/user/add.html");
  }

  AuthUser.updateOne(
    { _id: decoded.id },
    { $push: { customerInfo: req.body } },
    { runValidators: true }
  )
    .then(() => {
      req.flash("success", "Customer registered successfully.");
      res.redirect("/home");
    })
    .catch((err) => {
      console.log("Update Error:", err);
      // Friendly error message for Mongoose validation
      let message = "Failed to add customer. Please check your input.";
      if (err.errors) {
        const firstError = Object.values(err.errors)[0];
        message = firstError.message;
      }
      req.flash("error", message);
      res.redirect("/user/add.html");
    });
};

// done
//   /edit/:id
const user_delete = (req, res) => {
  AuthUser.updateOne(
    { "customerInfo._id": req.params.id },
    { $pull: { customerInfo: { _id: req.params.id } } }
  )
    .then((result) => {
      res.redirect("/home");
      console.log(result);
    })
    .catch((err) => {
      console.log(err);
    });
};

// done
//  view/:id
const user_view_get = (req, res) => {
  // result ==> object
  AuthUser.findOne({ "customerInfo._id": req.params.id })
    .then((result) => {
      const clickedObject = result.customerInfo.find((item) => {
        return item._id == req.params.id;
      });

      res.render("user/view", { obj: clickedObject, moment: moment });
    })
    .catch((err) => {
      console.log(err);
    });
};

// done
// edit/:id
const user_edit_get = (req, res) => {
  AuthUser.findOne({ "customerInfo._id": req.params.id })
    .then((result) => {
      const clickedObject = result.customerInfo.find((item) => {
        return item._id == req.params.id;
      });

      res.render("user/edit", { obj: clickedObject, moment: moment });
    })
    .catch((err) => {
      console.log(err);
    });
};

// done
// /edit/:id
const user_put = (req, res) => {
  AuthUser.updateOne(
    { "customerInfo._id": req.params.id },
    { "customerInfo.$": req.body },
    { runValidators: true }
  )
    .then((result) => {
      req.flash("success", "Profile updated successfully.");
      res.redirect("/home");
    })
    .catch((err) => {
      console.log("Update Error:", err);
      let message = "Failed to update profile.";
      if (err.errors) {
        const firstError = Object.values(err.errors)[0];
        message = firstError.message;
      }
      req.flash("error", message);
      res.redirect(`/edit/${req.params.id}`);
    });
};

// done
const user_add_get = (req, res) => {
  res.render("user/add");
};

const user_search_post = (req, res) => {
  const searchText = req.body.searchText.trim();
  const decoded = jwt.verify(req.cookies.jwt, process.env.JWT_SECRET_KEY);
  const regex = new RegExp(searchText, "i");

  AuthUser.findOne({ _id: decoded.id })
    .then((result) => {
      const searchCustomers = result.customerInfo.filter((item) => {
        return (
          regex.test(item.firstName) ||
          regex.test(item.lastName) ||
          regex.test(item.email) ||
          regex.test(item.country)
        );
      });

      res.render("user/search", { arr: searchCustomers, moment: moment });
    })
    .catch((err) => {
      console.log(err);
    });
};

const user_add_note_post = async (req, res) => {
  try {
    const decoded = jwt.verify(req.cookies.jwt, process.env.JWT_SECRET_KEY);
    const user = await AuthUser.findById(decoded.id);

    const note = {
      _id: new mongoose.Types.ObjectId(),
      body: req.body.noteBody,
      addedBy: user.username,
      createdAt: new Date(),
    };

    await AuthUser.updateOne(
      { "customerInfo._id": req.params.id },
      { $push: { "customerInfo.$.notes": note } }
    );

    res.redirect(`/view/${req.params.id}`);
  } catch (err) {
    console.log(err);
    res.status(500).send("Error adding note");
  }
};

const user_delete_note_post = async (req, res) => {
  try {
    const { id, noteId } = req.params;
    const result = await AuthUser.updateOne(
      { "customerInfo._id": id },
      { $pull: { "customerInfo.$.notes": { _id: noteId } } }
    );
    
    res.redirect(`/view/${id}`);
  } catch (err) {
    console.log("Delete Error:", err);
    res.status(500).send("Error deleting note");
  }
};

module.exports = {
  user_index_get,
  user_edit_get,
  user_view_get,
  user_search_post,
  user_delete,
  user_put,
  user_add_get,
  user_post,
  user_add_note_post,
  user_delete_note_post,
};
