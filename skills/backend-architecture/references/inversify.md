# InversifyJS

Where the [backend conventions](../SKILL.md) live when the container is InversifyJS.

- The composition root wires every use case through an InversifyJS container, from the first one.
- `apps/server/src/composition/container.ts` is the only file that imports Inversify. The import rules keep it out of the business modules and infra, and review keeps it out of the rest of the app.
- Each `<UseCase>Deps` has a token, bound to its `build<UseCase>Deps` builder as a resolved value, with the database token as its input.
- No decorators and no injectable classes. Use cases stay plain functions, and nothing outside the composition root knows a container exists.
- `server.ts` resolves the tokens once, when the app is built, and hands each route only the dependencies of its own module.
- An API test passes a test database to `createApp`, which builds the same container. Nothing is rebound for a test.

## Official guidance

<https://inversify.io/docs/introduction/getting-started/>
