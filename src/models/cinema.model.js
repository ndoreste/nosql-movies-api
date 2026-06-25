import mongoose from 'mongoose';

const cinemaSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'El nombre del cine es obligatorio'], trim: true },
    city: { type: String, required: [true, 'La ciudad es obligatoria'], trim: true },
    address: { type: String, required: [true, 'La dirección es obligatoria'], trim: true },
    rooms: { type: Number, min: 1, default: 1 },
    phone: { type: String, trim: true },
    movies: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Movie' }]
  },
  {
    timestamps: true,
    versionKey: false,
    toJSON: {
      virtuals: true,
      transform(_doc, ret) {
        ret.id = ret._id.toString();
        delete ret._id;
        return ret;
      }
    }
  }
);

export const Cinema = mongoose.model('Cinema', cinemaSchema);
