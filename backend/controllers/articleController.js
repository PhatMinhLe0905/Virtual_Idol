import Article from "../models/Article.js";

export const getArticles = async (req, res) => {
  const articles = await Article.find().sort({ createdAt: -1 });
  res.json(articles);
};

export const createArticle = async (req, res) => {
  const { title, content } = req.body;

  const article = new Article({
    title,
    content,
    cover: req.file ? `/uploads/articles/${req.file.filename}` : null,
  });

  await article.save();
  res.json(article);
};

export const updateArticle = async (req, res) => {
  const { id } = req.params;
  const { title, content } = req.body;

  const updateData = { title, content };
  if (req.file) {
    updateData.cover = `/uploads/articles/${req.file.filename}`;
  }

  const article = await Article.findByIdAndUpdate(id, updateData, {
    new: true,
  });

  res.json(article);
};

export const deleteArticle = async (req, res) => {
  const { id } = req.params;
  await Article.findByIdAndDelete(id);
  res.json({ message: "Deleted" });
};
