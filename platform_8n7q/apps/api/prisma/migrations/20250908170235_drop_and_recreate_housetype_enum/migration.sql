-- Drop and recreate HouseType enum with new values
-- Since wizards table is empty, we can safely drop and recreate the enum

-- Step 1: Drop foreign key constraints that reference the enum
ALTER TABLE "wizards" DROP CONSTRAINT IF EXISTS "wizards_house_check";
ALTER TABLE "house_rules" DROP CONSTRAINT IF EXISTS "house_rules_house_check";

-- Step 2: Temporarily change columns to text type
ALTER TABLE "wizards" ALTER COLUMN "house" TYPE TEXT;
ALTER TABLE "house_rules" ALTER COLUMN "house" TYPE TEXT USING "house"::TEXT;

-- Step 3: Drop the old enum type
DROP TYPE "HouseType";

-- Step 4: Create the new enum with updated values
CREATE TYPE "HouseType" AS ENUM ('gryvenmoor', 'humberpuff', 'slythermere', 'ravencourt');

-- Step 5: Change columns back to use the new enum type
ALTER TABLE "wizards" ALTER COLUMN "house" TYPE "HouseType" USING "house"::"HouseType";
ALTER TABLE "house_rules" ALTER COLUMN "house" TYPE "HouseType" USING "house"::"HouseType";