const app = require('./app');
const { connectDatabase } = require('./config/database');
const { seedDefaultUser } = require('./seeders/defaultUserSeeder');

const PORT = process.env.PORT || 5000;

(async () => {
  try {
    await connectDatabase();
    await seedDefaultUser();
    app.listen(PORT, () => {
      console.log(`Server listening on port ${PORT}`);
    });
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
})();
