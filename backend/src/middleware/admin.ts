const admin = (req: any, res: any, next: any) => {
  if (req.user && req.user.role !== "admin") {
    res.status(403).json({ message: "Access denied. Admin only." });
  }
  next();
};

export default admin;
