# Vendor fix notes (antivirus)

## What happened

Antivirus removed or quarantined:

- `vendor/laravel/framework/src/Illuminate/Foundation/resources/server.php`

Error seen: *Failed opening required '...vendor/laravel/framework/src/Illuminate/Foundation/Console/../resources/server.php'*

## What was done

1. **No custom changes in vendor** – Nothing in `vendor/` was modified by you; it’s all Composer-managed. No customizations were lost.

2. **Restored missing file** – The missing `server.php` was recreated with the standard Laravel development server router content (used by `php artisan serve` when no project-level `server.php` exists).

## If it happens again

**Option A – Restore only this file**  
Ensure this file exists with the same router logic:

- `vendor/laravel/framework/src/Illuminate/Foundation/resources/server.php`

**Option B – Full reinstall (your usual fix)**  
- Delete the `vendor` folder.  
- Run: `composer install`  
- No need to change `composer.json` or `composer.lock` unless you intended to.

## Avoiding future deletions

- Add the project (or at least `vendor`) to your antivirus exclusions, or  
- Use “allow”/“restore” for the reported file so it isn’t deleted.
