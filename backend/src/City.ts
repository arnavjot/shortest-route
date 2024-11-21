import mongoose, { Document } from 'mongoose';

export interface ICity extends Document {
  name: string;
  lat: number;
  lng: number;
  neighbors: { name: string; distance: number }[];
}

const citySchema = new mongoose.Schema<ICity>({
  name: { type: String, required: true, unique: true },
  lat: { type: Number, required: true },
  lng: { type: Number, required: true },
  neighbors: [{ _id: false, name: { type: String, required: true }, distance: { type: Number, required: true, min: 0 } }],
});

const City = mongoose.model<ICity>('City', citySchema);

export default City;
