import {
  pgTable,
  uuid,
  text,
  timestamp,
  date,
  numeric,
  pgEnum,
  jsonb,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

export const bankSourceEnum = pgEnum("bank_source", [
  "barclays",
  "amex",
  "revolut",
]);

export const transactionStatusEnum = pgEnum("transaction_status", [
  "pending",
  "categorized",
]);

export const categories = pgTable("categories", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
});

export const subcategories = pgTable("subcategories", {
  id: uuid("id").primaryKey().defaultRandom(),
  categoryId: uuid("category_id")
    .notNull()
    .references(() => categories.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
});

export const rawTransactions = pgTable("raw_transactions", {
  id: uuid("id").primaryKey().defaultRandom(),
  bankSource: bankSourceEnum("bank_source").notNull(),
  uploadedAt: timestamp("uploaded_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  rawData: jsonb("raw_data").notNull(),
});

export const transactions = pgTable("transactions", {
  id: uuid("id").primaryKey().defaultRandom(),
  rawTransactionId: uuid("raw_transaction_id"),
  date: date("date").notNull(),
  description: text("description").notNull(),
  amount: numeric("amount", { precision: 10, scale: 2 }).notNull(),
  merchant: text("merchant"),
  notes: text("notes"),
  bankSource: bankSourceEnum("bank_source").notNull(),
  categoryId: uuid("category_id").notNull(),
  subcategoryId: uuid("subcategory_id").notNull(),
  status: transactionStatusEnum("status").notNull().default("pending"),
  uploadedAt: timestamp("uploaded_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const categoriesRelations = relations(categories, ({ many }) => ({
  subcategories: many(subcategories),
  transactions: many(transactions),
}));

export const subcategoriesRelations = relations(
  subcategories,
  ({ one, many }) => ({
    category: one(categories, {
      fields: [subcategories.categoryId],
      references: [categories.id],
    }),
    transactions: many(transactions),
  })
);

export const rawTransactionsRelations = relations(
  rawTransactions,
  ({ many }) => ({
    transactions: many(transactions),
  })
);

export const transactionsRelations = relations(
  transactions,
  ({ one }) => ({
    category: one(categories, {
      fields: [transactions.categoryId],
      references: [categories.id],
    }),
    subcategory: one(subcategories, {
      fields: [transactions.subcategoryId],
      references: [subcategories.id],
    }),
    rawTransaction: one(rawTransactions, {
      fields: [transactions.rawTransactionId],
      references: [rawTransactions.id],
    }),
  })
);
