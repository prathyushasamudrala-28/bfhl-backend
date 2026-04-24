const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());
app.get("/", (req, res) => {
    res.send("Server is working");
});

app.post("/bfhl", (req, res) => {
    const data = req.body.data || [];

    let valid = [];
    let invalid = [];
    let duplicate = [];
    let seen = new Set();

    // Step 1: Validate
    data.forEach(item => {
        item = item.trim();

        if (!/^[A-Z]->[A-Z]$/.test(item) || item[0] === item[3]) {
            invalid.push(item);
        } else if (seen.has(item)) {
            if (!duplicate.includes(item)) duplicate.push(item);
        } else {
            seen.add(item);
            valid.push(item);
        }
    });

    // Step 2: Build graph
    let graph = {};
    let childrenSet = new Set();

    valid.forEach(edge => {
        let [parent, child] = edge.split("->");

        if (!graph[parent]) graph[parent] = [];
        graph[parent].push(child);

        childrenSet.add(child);
    });

    // Step 3: Find roots
    let roots = Object.keys(graph).filter(node => !childrenSet.has(node));

    let hierarchies = [];
    let maxDepth = 0;
    let largestRoot = "";

    // Step 4: DFS for tree + depth
    function buildTree(node) {
        let tree = {};
        let depth = 1;

        if (graph[node]) {
            let maxChildDepth = 0;

            graph[node].forEach(child => {
                let result = buildTree(child);
                tree[child] = result.tree;
                maxChildDepth = Math.max(maxChildDepth, result.depth);
            });

            depth += maxChildDepth;
        }

        return { tree, depth };
    }

    roots.forEach(root => {
        let result = buildTree(root);

        if (result.depth > maxDepth) {
            maxDepth = result.depth;
            largestRoot = root;
        }

        hierarchies.push({
            root: root,
            tree: { [root]: result.tree },
            depth: result.depth
        });
    });

    res.json({
        user_id: "Prathyusha Samudrala",
        email_id: "prathyushasamudrala28@gmail.com",
        college_roll_number: "RA2311026010663",
        hierarchies: hierarchies,
        invalid_entries: invalid,
        duplicate_edges: duplicate,
        summary: {
            total_trees: hierarchies.length,
            total_cycles: 0,
            largest_tree_root: largestRoot
        }
    });
});
app.listen(3000, () => console.log("Server running"));