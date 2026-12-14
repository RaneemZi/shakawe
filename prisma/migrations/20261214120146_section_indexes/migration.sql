BEGIN;

-- Block writes while moving requests and removing duplicate sections.
LOCK TABLE "Request", "Section" IN SHARE ROW EXCLUSIVE MODE;

-- Keep the lowest ID and its original display name for each group.
CREATE TEMP TABLE section_name_duplicates ON COMMIT DROP AS
SELECT section_id, canonical_id
FROM (
    SELECT "id" AS section_id,
           MIN("id") OVER (PARTITION BY lower("name")) AS canonical_id
    FROM "Section"
) AS section_groups
WHERE section_id <> canonical_id;

UPDATE "Request" AS request
SET "sectionId" = duplicates.canonical_id
FROM section_name_duplicates AS duplicates
WHERE request."sectionId" = duplicates.section_id;

DELETE FROM "Section" AS section
USING section_name_duplicates AS duplicates
WHERE section."id" = duplicates.section_id;

-- CreateIndex
CREATE INDEX "Request_status_idx" ON "Request"("status");

-- CreateIndex
CREATE INDEX "Request_sectionId_idx" ON "Request"("sectionId");

-- CreateIndex
CREATE INDEX "Request_employeeId_idx" ON "Request"("employeeId");

-- Enforce case-insensitive section name uniqueness.
CREATE UNIQUE INDEX "Section_name_lower_key"
ON "Section" (lower("name"));

-- Support case-insensitive substring searches on section names.
CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE INDEX "Section_name_trgm_idx"
ON "Section" USING GIN ("name" gin_trgm_ops);

COMMIT;
