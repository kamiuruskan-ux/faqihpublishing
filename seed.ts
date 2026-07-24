import { db } from "./src/db/index.js";
import { books, bookProjects, publishingPackages, royaltyRecords, siteCmsConfig } from "./src/db/schema.js";
import { INITIAL_BOOKS, INITIAL_PROJECTS, INITIAL_PACKAGES, DEFAULT_SITE_CMS } from "./src/data/mockData.js";
import { INITIAL_ROYALTIES } from "./src/lib/googleSpreadsheetDataService.js";
import dotenv from "dotenv";

dotenv.config();

async function seed() {
  console.log("Seeding database...");
  try {
    const existingBooks = await db.select().from(books);
    if (existingBooks.length === 0 && INITIAL_BOOKS.length > 0) {
      await db.insert(books).values(INITIAL_BOOKS);
      console.log("Seeded books");
    }

    const existingProjects = await db.select().from(bookProjects);
    if (existingProjects.length === 0 && INITIAL_PROJECTS.length > 0) {
      await db.insert(bookProjects).values(INITIAL_PROJECTS);
      console.log("Seeded bookProjects");
    }

    const existingPackages = await db.select().from(publishingPackages);
    if (existingPackages.length === 0 && INITIAL_PACKAGES.length > 0) {
      await db.insert(publishingPackages).values(INITIAL_PACKAGES);
      console.log("Seeded packages");
    }

    const existingRoyalties = await db.select().from(royaltyRecords);
    if (existingRoyalties.length === 0 && INITIAL_ROYALTIES.length > 0) {
      await db.insert(royaltyRecords).values(INITIAL_ROYALTIES);
      console.log("Seeded royalties");
    }

    const existingCms = await db.select().from(siteCmsConfig);
    if (existingCms.length === 0) {
      await db.insert(siteCmsConfig).values(DEFAULT_SITE_CMS);
      console.log("Seeded cms");
    }

    console.log("Database seeded successfully");
  } catch (err) {
    console.error("Error seeding database:", err);
  }
}

seed().then(() => process.exit(0));
