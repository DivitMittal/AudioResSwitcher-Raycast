_: let
  extensions-on = rec {
    push = {
      branches = ["master" "main"];
      paths = [
        "raycast-extension/**"
        "vicinae-extension/**"
        ".github/workflows/extensions-test.yml"
      ];
    };
    pull_request = push;
    workflow_dispatch = {};
  };

  checkout-step = {
    name = "Checkout repo";
    uses = "actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1"; # v7.0.1
    "with" = {
      fetch-depth = 1;
      persist-credentials = false;
    };
  };

  setup-node-step = cache-dir: {
    name = "Setup Node.js";
    uses = "actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce"; # v7.2.0
    "with" = {
      node-version = "22";
      cache = "npm";
      cache-dependency-path = "${cache-dir}/package-lock.json";
    };
  };
in {
  flake.actions-nix.workflows.".github/workflows/extensions-test.yml" = {
    on = extensions-on;
    jobs = {
      raycast-extension = {
        permissions.contents = "read";
        steps = [
          checkout-step
          (setup-node-step "raycast-extension")
          {
            name = "Install dependencies";
            working-directory = "raycast-extension";
            run = "npm ci";
          }
          {
            name = "Run unit tests";
            working-directory = "raycast-extension";
            run = "npm test";
          }
        ];
      };

      vicinae-extension = {
        permissions.contents = "read";
        steps = [
          checkout-step
          (setup-node-step "vicinae-extension")
          {
            name = "Install dependencies";
            working-directory = "vicinae-extension";
            run = "npm ci";
          }
          {
            name = "Lint manifest";
            working-directory = "vicinae-extension";
            run = "npm run lint";
          }
          {
            name = "Run unit tests";
            working-directory = "vicinae-extension";
            run = "npm test";
          }
        ];
      };
    };
  };
}
