1. Install the dependencies

```
npm run start
```

2. Copy `.env.template` to `.env`and add environment variables.
3. Run docker compose to create postgres database

```
docker compose up -d
```

4. Run local server

```
npm run start:dev
```

5. Run seed to populate DB

```
GET http://localhost:3000/seed
```

6. Test notification delivery calling:

```
http://localhost:3000/payment/test
```
