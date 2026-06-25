const bcrypt = require('bcryptjs');
const prisma = require('../utils/prisma');

async function listUsers(req, res) {
  const users = await prisma.user.findMany({
    select: { id: true, username: true, role: true, createdAt: true },
    orderBy: { username: 'asc' },
  });
  res.json(users);
}

async function createUser(req, res) {
  const { username, password, role } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: 'Usuario y contraseña son obligatorios' });
  }

  const existing = await prisma.user.findUnique({ where: { username } });
  if (existing) {
    return res.status(409).json({ error: 'Ya existe un usuario con ese nombre' });
  }

  const hashed = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: { username, password: hashed, role: role || 'viewer' },
    select: { id: true, username: true, role: true, createdAt: true },
  });
  res.status(201).json(user);
}

async function updateUser(req, res) {
  const id = Number(req.params.id);
  const { username, password, role } = req.body;

  const updateData = {};
  if (username !== undefined) updateData.username = username;
  if (role !== undefined) updateData.role = role;
  if (password) updateData.password = await bcrypt.hash(password, 10);

  const user = await prisma.user.update({
    where: { id },
    data: updateData,
    select: { id: true, username: true, role: true, createdAt: true },
  });
  res.json(user);
}

async function deleteUser(req, res) {
  const id = Number(req.params.id);
  if (req.user?.id === id) {
    return res.status(400).json({ error: 'No puedes eliminar tu propio usuario' });
  }
  await prisma.user.delete({ where: { id } });
  res.status(204).send();
}

module.exports = { listUsers, createUser, updateUser, deleteUser };
