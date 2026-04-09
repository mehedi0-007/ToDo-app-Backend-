import Todo from "../models/todoModel.js";


export const getAllTodos = async (req, res, next) => {
  try {
    const filter = req.user.role === "admin" ? {} : { owner: req.user.id };
    const todos = await Todo.find(filter).populate("owner", "username email");
    res.status(200).json({ count: todos.length, todos });
  } catch (err) {
    next(err);
  }
};


export const getTodoById = async (req, res, next) => {
  try {
    const todo = await Todo.findById(req.params.id).populate("owner", "username");

    if (!todo) return res.status(404).json({ error: "Todo not found" });

    if (todo.owner._id.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({ error: "Access denied" });
    }

    res.status(200).json({ todo });
  } catch (err) {
    next(err);
  }
};


export const createTodo = async (req, res, next) => {
  try {
    const { name, description, status } = req.body;

    if (!name) return res.status(400).json({ error: "name is required" });

    const todo = await Todo.create({
      name,
      description,
      status,
      owner: req.user.id,
    });

    res.status(201).json({ message: "Todo created successfully", todo });
  } catch (err) {
    next(err);
  }
};


export const updateTodo = async (req, res, next) => {
  try {
    const todo = await Todo.findById(req.params.id);

    if (!todo) return res.status(404).json({ error: "Todo not found" });

    if (todo.owner.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({ error: "Access denied" });
    }

    const { name, description, status } = req.body;
    if (name) todo.name = name;
    if (description !== undefined) todo.description = description;
    if (status) todo.status = status;

    await todo.save();

    res.status(200).json({ message: "Todo updated successfully", todo });
  } catch (err) {
    next(err);
  }
};


export const deleteTodo = async (req, res, next) => {
  try {
    const todo = await Todo.findById(req.params.id);

    if (!todo) return res.status(404).json({ error: "Todo not found" });

    if (todo.owner.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({ error: "Access denied" });
    }

    await todo.deleteOne();

    res.status(200).json({ message: "Todo deleted successfully" });
  } catch (err) {
    next(err);
  }
};
