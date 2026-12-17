# Handing this site to someone else

Pick one of these. The site has no hard-coded addresses, so it works under any account or repository name.

## Option 1: Transfer the repository

Best for a permanent handover. The new owner gets everything, including the history.

1. Ask the new owner for their GitHub username, or the name of their GitHub organization.
2. In the repository, go to **Settings**, scroll to **Danger Zone**, and click **Transfer**.
3. Enter the new owner, type the repository name to confirm, and finish the transfer.
4. If it is going to a personal account, the new owner gets an email and must accept **within one day**, or the invitation expires.

Then the new owner should:

1. Open **Settings**, then **Pages**, and check that the source is the `main` branch. Set it if it is blank.
2. Make any small edit, so that GitHub rebuilds the site at its new address.
3. Open **Settings**, then **Collaborators**, and decide who keeps access. The previous owner stays on as a collaborator until removed.

Good to know:

- The website address changes with the owner (`new-owner.github.io/repository-name`), and **the old address does not forward to it**. Use a custom domain if the address needs to stay the same.
- The new owner can't already have a repository with the same name.
- To transfer into an organization, you need permission to create repositories there.

## Option 2: Let them make their own copy

Best if you want to keep your version, or give the template to several people.

1. In **Settings**, under **General**, tick **Template repository**.
2. Send them the link. They click **Use this template** and get a clean copy in their own account.
3. They turn on Pages, as described in the [README](README.md).

## Option 3: Send the files

Send the ZIP file. The recipient follows "Put it online" in the [README](README.md).

## Using a custom domain

The new owner should register and control the domain, such as `example.org`. In **Settings**, then **Pages**, they enter it under **Custom domain** and follow GitHub's instructions for the domain's DNS records. If a domain is already connected when you transfer the site, agree on who will update those records.

## Also pass on

- The login for the contact email account
- The login for the domain registrar, if there is a custom domain
- The original logo files, if you replace the placeholder logo
