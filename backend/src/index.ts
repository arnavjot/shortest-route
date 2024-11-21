import 'dotenv/config';
import { createApp } from './app';
import City from './City';
import { connect } from './db';

const PORT = Number(process.env.PORT) || 3000;

connect()
  .then(() => {
    const app = createApp(() => City.find().lean());
    app.listen(PORT, () => console.log(`Server is running on port ${PORT}`));
  })
  .catch((error) => {
    console.error('Could not connect to MongoDB:', error.message);
    process.exit(1);
  });
