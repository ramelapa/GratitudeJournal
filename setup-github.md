# GitHub Setup Instructions

## Push CloudCleanr Code to GitHub

Use this repo URL to publish the CloudCleanr MVP code:

- Repository: https://github.com/ramelapa/cloudcleanr.git

### 1. Add the Remote
If the remote isn't configured yet, add it:

```bash
git remote add origin https://github.com/ramelapa/cloudcleanr.git
```

To verify, run `git remote -v` and confirm `origin` points to the URL above.

### 2. Commit Your Changes

```bash
git add .
git commit -m "Add CloudCleanr MVP"
```

### 3. Push to GitHub

```bash
git push -u origin work
```

If your default branch should be `main`, push with `git push -u origin main` instead.

### Notes
- Ensure your `.env` files are not committed.
- You need write access to `ramelapa/cloudcleanr` to push successfully.
- If push fails due to authentication, create a GitHub Personal Access Token and try again.
