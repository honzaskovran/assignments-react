import jsonServer from "json-server";

type Item = {
    id: number;
    label: string;
    isDone: boolean;
    createdAt: number;
    finishedAt?: number;
};

type Database = {
    items: Item[];
};

const server = jsonServer.create();
const router = jsonServer.router<Database>("db.json");
const middlewares = jsonServer.defaults();

server.use(middlewares);

server.use(jsonServer.bodyParser);
server.use((req, res, next) => {
    if (req.method === "POST") {
        req.body.createdAt = Date.now();
    }
    next();
});

// Marks an item as done. Idempotent: an already done item keeps its original `finishedAt`.
server.post("/items/:id/done", (req, res) => {
    // Accept plain digits only; Number() alone would also accept "0x2", "1e0", " 2 " or "2.0".
    if (!/^\d+$/.test(req.params.id)) {
        res.status(400).json({ error: "Invalid item id" });
        return;
    }
    const id = Number(req.params.id);

    const item = router.db.get("items").find({ id });
    const current = item.value();
    if (!current) {
        res.status(404).json({ error: "Item not found" });
        return;
    }
    if (current.isDone) {
        res.json(current);
        return;
    }

    res.json(item.assign({ isDone: true, finishedAt: Date.now() }).write());
});

// Use default router
server.use(router);
server.listen(3000, () => {
    console.log("JSON Server is running");
});
