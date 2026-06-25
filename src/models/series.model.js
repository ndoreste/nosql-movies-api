import mongoose from 'mongoose';

const seriesSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'El título de la serie es obligatorio'], trim: true },
    creator: { type: String, required: [true, 'El creador de la serie es obligatorio'], trim: true },
    seasons: { type: Number, required: [true, 'El número de temporadas es obligatorio'], min: 1 },
    genre: { type: String, required: [true, 'El género de la serie es obligatorio'], trim: true },
    platform: { type: String, required: [true, 'La plataforma es obligatoria'], trim: true }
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

export const Series = mongoose.model('Series', seriesSchema);
