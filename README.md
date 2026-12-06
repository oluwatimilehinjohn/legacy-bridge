# crash-bridge

Manual deploy

- ssh to the box
- cd into the checkout and build with `docker build -t crash-bridge .`
- run `docker run -d --name crash-bridge -p 3000:3000 crash-bridge`
- restart by hand with `docker restart crash-bridge`

Sometimes slow.
Restart if stuck.
