# Klingenberg Recipes

Next.js (App Router) + MongoDB version of bklingenberg.com/recipes.

- A–Z index with letter jump links, plus search and category filter
- Recipe pages with ingredients, directions, source link and photo
- Add, edit and delete recipes (optionally protected by a password)
- REST API: `GET/POST /api/recipes`, `GET/PUT/DELETE /api/recipes/:id`

## Run it

```bash
npm install
cp .env.example .env.local   # then set MONGODB_URI
npm run seed                 # loads a few sample recipes
npm run dev                  # http://localhost:3000
```

Needs Node 20.6+ (the seed script uses `--env-file`).

## Importing the rest of your recipes

Put them in a JSON array using this shape and run `npm run seed -- path/to/file.json`
(recipes are matched by title, so re-running updates instead of duplicating):

```json
{ "title": "", "category": "", "tag": "", "cookTime": "", "servings": "",
  "ingredients": ["one per line"], "directions": ["one per step"],
  "sourceUrl": "", "image": "file.jpg or full URL" }
```

In ingredients/directions, a line starting with `#` renders as a sub-heading.
Bare image file names are prefixed with `NEXT_PUBLIC_IMAGE_BASE`.

## Photos

The add/edit form has a photo picker. Photos are resized in the browser (max 1600px),
uploaded to `POST /api/images`, and stored in MongoDB (GridFS bucket `images`). They are served from
`/api/images/:id`, and removed automatically when a recipe's photo is replaced or the recipe is deleted.
Limits: JPEG, PNG, WebP or GIF, up to 5 MB. Recipes seeded with bare file names still use `NEXT_PUBLIC_IMAGE_BASE`.

## Moving existing photos into MongoDB

Recipes that reference a file name (or a full URL) can be copied into the database:

```bash
npm run migrate-images -- --dry-run     # preview
npm run migrate-images                  # download from NEXT_PUBLIC_IMAGE_BASE
npm run migrate-images -- --dir ./img   # or read from a local folder of photos
```

Re-running is safe; recipes already migrated are skipped, and the original files are never touched.
