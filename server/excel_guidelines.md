# Data Lineage Excel Import Guidelines

This guide explains how to properly populate the `data_dictionary_template.xlsx` file. Our import script is extremely strict to ensure our Neo4j graph database remains 100% accurate. **If you violate any of these rules, the import script will instantly reject your file and print the exact row where you made the error.**

## General Rules
- Do **NOT** rename the sheets (`Systems`, `Tables`, `Columns`, `Flows`). The script requires these exact names.
- Do **NOT** rename or delete the required column headers in row 1.
- You **CAN** add as many extra columns as you want for your own notes (e.g., `Team Owner`, `Jira Ticket`, `Notes`). The script will simply ignore them.

---

## The FQN Rule (Fully Qualified Names)
The most important rule in this template is the `id` field. Because column names like `status` or `customer_id` repeat all the time across different databases, you must provide a **Fully Qualified Name (FQN)** so the script knows exactly which one you mean. 

You must separate the hierarchy with dots (`.`).
- **System ID**: `core_db`
- **Table ID**: `core_db.users` *(System + Table)*
- **Column ID**: `core_db.users.customer_id` *(System + Table + Column)*

---

## Sheet 1: Systems
Defines the high-level platforms, databases, or data lakes.
- `id` (Required): Unique system identifier (e.g., `core_db`, `snowflake_prod`).
- `name` (Required): Human-readable name.
- `type` (Required): E.g., `PostgreSQL`, `Snowflake`, `Kafka`.
- `owner` (Optional): Team responsible.

## Sheet 2: Tables
Defines the tables, topics, or files within a system.
- `id` (Required): MUST be exactly `system_id.table_name`.
- `system_id` (Required): Must match an ID in the Systems sheet.
- `name` (Required): The actual table name.
- `schema` (Optional): The database schema (e.g., `public`, `dbo`).

## Sheet 3: Columns
Defines the exact attributes inside a table.
- `id` (Required): MUST be exactly `table_id.column_name`.
- `table_id` (Required): Must match an ID in the Tables sheet.
- `name` (Required): The actual column name.
- `dataType` (Required): E.g., `VARCHAR`, `UUID`, `TIMESTAMP`.
- `isPrimaryKey` (Optional): `true` or `false`.
- `description` (Optional): Business definition.

## Sheet 4: Flows (The Lineage)
Defines how data moves from point A to point B.
- `source_column_id` (Required): The FQN of the origin column (must exist in Columns sheet).
- `target_column_id` (Required): The FQN of the destination column (must exist in Columns sheet).
- `method` (Optional): How it moves (e.g., `Fivetran`, `dbt`, `Kafka Connect`).
- `transformation` (Optional): What happens to it (e.g., `1:1 Replication`, `CAST(INT)`, `Regex Mask`).

> [!WARNING]
> The script checks for Foreign Key integrity. If your Flows sheet references a `source_column_id` that you forgot to define in the Columns sheet, the import will fail to prevent ghost lineage paths!
