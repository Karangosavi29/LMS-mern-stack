// backend/controllers/userController.js

export const getUserProfile = async (req, res) => {
  try {
    const user = req.user;
    if (user) {
      res.json(user); // sends user data attached by the auth middleware
    } else {
      res.status(404).json({ message: "User not found" });
    }
  } catch (error) {
    console.error("Error in getUserProfile:", error);
    res.status(500).json({ message: "Server error" });
  }
};
