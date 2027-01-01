# Okatana Teacher Hub

The website for the teachers of **Okatana Secondary School**: classes, schemes of work, lesson plans, activities with their memorandum, assessment plans, marks, and the NIED assessment record sheets of every subject, ready to change and print.

| Where | Address |
| --- | --- |
| Firebase Hosting | https://okatanasecondaryschool.web.app |
| GitHub Pages | https://fmsabisai.github.io/okatanasecondaryschool/ |

Both addresses are the same app. It uses the accounts and the database of [Teachers Hub](https://teachers-hub-na.web.app), so a teacher signs in with the same Google account on all of them and finds the same work. A new teacher is approved under **Administration**.

## Changing it

This repository is made from [fmsabisai/teachers-hub](https://github.com/fmsabisai/teachers-hub). Change the app there. Then open **Actions**, **Build and publish**, **Run workflow** here: it makes this copy again from the newest Teachers Hub, saves it in this repository and publishes it on GitHub Pages.

The name, the crest, the colours and the school details are in `editions/okatana` of that repository.

## Publishing

* **GitHub Pages:** the workflow above, `.github/workflows/pages.yml`. A push to `main` starts it too.
* **Firebase Hosting:** `firebase deploy --only hosting`.

The address of each site has to be in the list of authorised domains of the Firebase project `teachers-hub-na` (Authentication, Settings), or Google sign-in is refused.
