exports.get404 = (req, res, next) => {
    res.render("store/404",{pageTitle: "404 | Page Not Found",user:req.user||null})
}