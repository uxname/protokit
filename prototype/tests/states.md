# States on screenshots

Every list and request of every screen, and the screenshot (`screens/<name>--*.png`) that
shows each of its states. Kept next to the paths; the design critic checks it.

| Screen · element | Loading | Empty | Error | Offline | In progress | Done |
|---|---|---|---|---|---|---|
| Home · account controls | 03b-home-loading (no controls until the account is known) | 01-home-stranger | — | 03c-home-offline (an alert with a retry, no controls: the account is unknown) | — | 03-home-signed-in |
| Profile · photo | 08-profile-loading | 05-profile-initials (no photo) | 08b-profile-bad-file | 08c-profile-offline | unreachable: a spinner for the 250 ms save | 06-profile-photo-picture |
| Profile · remove photo dialog | — | — | unreachable: the simulated server refuses no removal | unreachable: the profile's buttons are disabled offline | unreachable: a spinner for the 250 ms save | 07-remove-photo-picture |
| Sign in · form | — | 02-sign-in | 02b-wrong-password | unreachable: signing in needs the network, the form is the same | — | 03-home-signed-in |
| Any wrong page | — | — | 04-not-found | — | — | — |
