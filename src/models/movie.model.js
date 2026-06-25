import mongoose from 'mongoose';

const movieSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'El título es obligatorio'], trim: true },
    director: { type: String, required: [true, 'El director es obligatorio'], trim: true },
    year: { type: Number, required: [true, 'El año es obligatorio'], min: 1888 },
    genre: { type: String, required: [true, 'El género es obligatorio'], trim: true },
    duration: { type: Number, min: 1 },
    synopsis: { type: String, trim: true },
    posterUrl: { type: String, trim: true }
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

export const Movie = mongoose.model('Movie', movieSchema);
