// Sample vault for the demos. Every fingerprint and public key below is made up.

export interface VaultKey {
	comment: string;
	created: string;
	device: string;
	fp: string;
	name: string;
	pub: string;
	signs?: boolean;
	type: string;
	used: string;
}

export const KEYS: VaultKey[] = [
	{
		name: "github",
		type: "ssh-ed25519",
		fp: "SHA256:Qm8rT2xNv0aYJ3dWfK7hZpC1uEoB5sLi9gRtXyV4nHc",
		pub: "ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIK7tWq2mXo9bE4hRyN8sVd3pGzLc1uJf6aYiO5kTnB0e you@macbook-pro",
		signs: true,
		used: "4 min ago",
		created: "12 Mar 2026",
		device: "macbook-pro",
		comment: "you@macbook-pro",
	},
	{
		name: "prod-deploy",
		type: "ssh-ed25519",
		fp: "SHA256:h4Vn9ZcKq2LwE7sYt0BxRj5uMdF8oPa3iGyT6kNeW1U",
		pub: "ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIHx3Pq8LmZt5cRvK1yWn7sBd4eJ0uGf2aOiT9hXoNk6V deploy@acme",
		used: "2 hours ago",
		created: "3 Feb 2026",
		device: "macbook-pro",
		comment: "deploy@acme",
	},
	{
		name: "gitlab-work",
		type: "ssh-ed25519",
		fp: "SHA256:Jt6yUe1WqA9oPz3LkXc8VbN5mRd2sFh7GiT0vEaYn4M",
		pub: "ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIBd9Lr4TxEo2nWq7YvKs1mZc6PfJ8uGa3hNiO0bXtR5k you@work",
		used: "yesterday",
		created: "19 Jan 2026",
		device: "ubuntu-server",
		comment: "you@work",
	},
	{
		name: "staging-db",
		type: "ssh-ed25519",
		fp: "SHA256:Bx2oPf7TnLs4KdWq9ZrY1cVe6uJmH3aGi8RtN0kXyE5",
		pub: "ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIMq5Zs8WnXt2oKr6YbVd9eLc3PfJ1uGh7aNiT4kXoB0y tunnel@staging",
		used: "3 days ago",
		created: "8 Jan 2026",
		device: "macbook-pro",
		comment: "tunnel@staging",
	},
	{
		name: "homelab",
		type: "ssh-rsa",
		fp: "SHA256:Lw7kRd3ZqN0xVt5YcB9sJf2uMe8oPa6iGhT1nXyE4UA",
		pub: "ssh-rsa AAAAB3NzaC1yc2EAAAADAQABAAACAQC5tWq2mXo9bE4hRyN8sVd3pGzLc1uJf6aYiO5kTnB0ePq8LmZt5cRvK1yWn7sBd4eJ0uGf2aOiT9hXoNk6VLr4TxEo2nWq7Yv root@homelab",
		used: "9 days ago",
		created: "2 Nov 2025",
		device: "windows-desktop",
		comment: "root@homelab",
	},
	{
		name: "legacy-ci",
		type: "ssh-rsa",
		fp: "SHA256:Ye5mUa8WtK1oPz6LrXc3VbN9dQs2jFh4GiT7vEkYn0B",
		pub: "ssh-rsa AAAAB3NzaC1yc2EAAAADAQABAAACAQDd9Lr4TxEo2nWq7YvKs1mZc6PfJ8uGa3hNiO0bXtR5kMq5Zs8WnXt2oKr6YbVd9eLc3PfJ1uGh7aNiT4kXoB0yBx2o ci@acme",
		used: "3 months ago",
		created: "14 Jun 2025",
		device: "macbook-pro",
		comment: "ci@acme",
	},
];

export const INSTALL = "npm i -g forgedssh";
export const REPO = "https://github.com/itzzritik/forged";
