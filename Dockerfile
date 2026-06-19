# Shared Claude Code image for the workshop, preconfigured to talk to OpenRouter.
# Docs: https://openrouter.ai/docs/cookbook/coding-agents/claude-code-integration
#
# Build context is the workshop root; the subproject dirs are bind-mounted at run
# time via docker-compose.yml (not copied in), so only entrypoint.sh is COPY'd.
FROM node:22-bookworm-slim

# Tools Claude Code uses for search / VCS / file ops.
RUN apt-get update && apt-get install -y --no-install-recommends \
        git \
        curl \
        ca-certificates \
        ripgrep \
        less \
    && rm -rf /var/lib/apt/lists/*

# Install Claude Code via the native installer. It drops the binary in
# ~/.local/bin (i.e. /root/.local/bin during build), which isn't on PATH for
# login shells (they re-source /etc/profile). Add it to PATH AND symlink it into
# /usr/local/bin so `claude` resolves in every shell type.
RUN curl -fsSL https://claude.ai/install.sh | bash \
    && ln -s /root/.local/bin/claude /usr/local/bin/claude
ENV PATH="/root/.local/bin:${PATH}"

# Static OpenRouter wiring (per the OpenRouter docs).
# ANTHROPIC_API_KEY must be explicitly empty so it doesn't conflict with the auth token.
ENV ANTHROPIC_BASE_URL="https://openrouter.ai/api" \
    ANTHROPIC_API_KEY="" \
    ANTHROPIC_DEFAULT_OPUS_MODEL="anthropic/claude-opus-4.8" \
    ANTHROPIC_DEFAULT_SONNET_MODEL="anthropic/claude-sonnet-4.6" \
    ANTHROPIC_DEFAULT_HAIKU_MODEL="anthropic/claude-haiku-4.5"

# Map the runtime OPENROUTER_API_KEY (from --env-file .env) onto the var Claude Code reads,
# and make the mapping available in every interactive shell too.
COPY entrypoint.sh /usr/local/bin/entrypoint.sh
RUN chmod +x /usr/local/bin/entrypoint.sh \
    && printf '\nexport ANTHROPIC_AUTH_TOKEN="$OPENROUTER_API_KEY"\nexport ANTHROPIC_API_KEY=""\n' >> /etc/bash.bashrc

# Subproject dirs are bind-mounted under here by docker-compose.
WORKDIR /work

ENTRYPOINT ["/usr/local/bin/entrypoint.sh"]
# Default to an interactive shell; override with e.g. `claude` to run the agent directly.
CMD ["bash"]
