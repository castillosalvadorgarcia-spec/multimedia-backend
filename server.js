const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Middlewares
app.use(express.json());
app.use(cors());

// Conexión a MongoDB Atlas (puedes usar tu misma cadena MONGO_URI en tu archivo .env)
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("🔥 Conectado exitosamente a MongoDB Atlas (Galería Multimedia)"))
  .catch(err => console.error("❌ Error de conexión a la base de datos:", err));

// ESQUEMA NOSQL: Aquí implementamos el "Reto de Optimización" (Array de tags)
const ElementoMultimediaSchema = new mongoose.Schema({
  titulo: { type: String, required: true },
  descripcion: String,
  imagenUrl: { type: String, required: true }, // Guardamos solo la URL en texto para no saturar la BD
  audioUrl: { type: String, required: true },  // Guardamos solo la URL en texto para optimizar recursos
  tags: [String],                              // Array dinámico de etiquetas (Reto NoSQL)
  fechaCreacion: { type: Date, default: Date.now }
});

const Multimedia = mongoose.model('Multimedia', ElementoMultimediaSchema);

// === RUTAS DEL API ===

// GET: Obtener todos los elementos multimedia de la galería
app.get('/api/multimedia', async (req, res) => {
  try {
    const elementos = await Multimedia.find().sort({ fechaCreacion: -1 });
    res.json(elementos);
  } catch (error) {
    res.status(500).json({ mensaje: "Error al obtener la galería multimedia", error });
  }
});

// POST: Registrar un nuevo elemento multimedia con sus URLs y etiquetas
app.post('/api/multimedia', async (req, res) => {
  try {
    const nuevoElemento = new Multimedia(req.body);
    await nuevoElemento.save();
    res.json({ mensaje: "¡Elemento multimedia guardado con éxito!", nuevoElemento });
  } catch (error) {
    res.status(500).json({ mensaje: "Error al guardar en la base de datos", error });
  }
});

// DELETE: Eliminar un elemento multimedia por su ID
app.delete('/api/multimedia/:id', async (req, res) => {
  try {
    const id = req.params.id;
    await Multimedia.findByIdAndDelete(id);
    res.json({ mensaje: "¡Elemento multimedia eliminado correctamente!" });
  } catch (error) {
    res.status(500).json({ mensaje: "Error al intentar eliminar el elemento", error });
  }
});

// UPDATE: Modificar un elemento multimedia existente por su ID
app.put('/api/multimedia/:id', async (req, res) => {
  try {
    const id = req.params.id;
    // { new: true } hace que Mongoose nos devuelva el documento ya modificado
    const elementoActualizado = await Multimedia.findByIdAndUpdate(id, req.body, { new: true });
    res.json({ mensaje: "¡Elemento multimedia actualizado con éxito!", elementoActualizado });
  } catch (error) {
    res.status(500).json({ mensaje: "Error al actualizar el elemento multimedia", error });
  }
});

// Configuración del Puerto para Render
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Servidor multimedia activo en el puerto ${PORT}`);
});