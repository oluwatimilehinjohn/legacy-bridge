# legacy-bridge

Manual deploy

- ssh to the box
- cd into the checkout and build with `docker build -t legacy-bridge .`
- run `docker run -d --name legacy-bridge -p 3000:3000 legacy-bridge`
- restart by hand with `docker restart legacy-bridge`

Sometimes slow.
Restart if stuck.
