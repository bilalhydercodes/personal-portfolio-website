const contact=require("../models/contactModel")
const User = require("../models/userModel");
const path = require("path");
const fs = require("fs");

exports.getIndex = (req, res) => {
    res.render("store/index", { pageTitle: "Home", user: req.user });
};
exports.getAbout = (req, res) => {
    res.render("store/about", { pageTitle: "About", user: req.user || null })
}
exports.getContact=(req, res) => {
    res.render("store/contact", { pageTitle: "Contact", user: req.user || null })
}
exports.getProjects=(req, res) => {
    res.render("store/projects", { pageTitle: "Projects" , user: req.user || null })
}
exports.getProfile=(req, res) => {
    res.render("store/profile", { pageTitle: "Profile" ,user: req.user || null})
}

exports.getEditProfile = (req, res) => {
    res.render("store/edit-profile", { pageTitle: "Edit Profile", user: req.user || null });
}

exports.postEditProfile = (req, res) => {
    const userId = req.user._id;
    const { name, email } = req.body;
    let photoPath = req.user.photo; // Keep existing photo by default

    // Handle multer errors
    if (req.fileValidationError) {
        return res.render('store/edit-profile', {
            pageTitle: 'Edit Profile',
            user: req.user,
            error: req.fileValidationError
        });
    }

    // If a new photo was uploaded
    if (req.file) {
        // Delete old photo if it exists
        if (req.user.photo && req.user.photo.startsWith('/uploads/')) {
            const oldPhotoPath = path.join(__dirname, '../public', req.user.photo);
            // Check if file exists before trying to delete
            fs.access(oldPhotoPath, fs.constants.F_OK, (err) => {
                if (!err) {
                    // File exists, delete it
                    fs.unlink(oldPhotoPath, (unlinkErr) => {
                        if (unlinkErr) {
                            console.log('Error deleting old photo:', unlinkErr);
                        }
                    });
                }
                // If file doesn't exist (ENOENT), just continue - no error needed
            });
        }
        // Set new photo path
        photoPath = '/uploads/' + req.file.filename;
    }

    User.findById(userId)
        .then(user => {
            if (name) user.name = name;
            if (email) user.email = email;
            if (photoPath) user.photo = photoPath;
            
            return user.save();
        })
        .then(updatedUser => {
            // Update the user in the request so navbar shows updated photo immediately
            req.user = updatedUser;
            res.locals.user = updatedUser;
            res.redirect('/profile');
        })
        .catch(err => {
            console.error('Error updating profile:', err);
            res.render('store/edit-profile', {
                pageTitle: 'Edit Profile',
                user: req.user,
                error: 'Error updating profile. Please try again.'
            });
        });
}

exports.postContact = (req, res) => {
    const { name, email, message } = req.body;
    const newContact = new contact({ name, email, message });
    newContact.save()
        .then(() => {
            res.redirect("/contact"); // Redirect to the contact page after successful submission
        })
        .catch(err => console.error(err));
}