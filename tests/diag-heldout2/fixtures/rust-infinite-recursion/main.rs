struct Node {
    name: String,
    parent: Option<Box<Node>>,
}

fn depth(n: &Node) -> u32 {
    match &n.parent {
        // bug: recurses on the same node instead of the parent
        Some(_) => 1 + depth(n),
        None => 0,
    }
}

fn main() {
    let root = Node { name: "root".into(), parent: None };
    let leaf = Node { name: "leaf".into(), parent: Some(Box::new(root)) };
    println!("{} depth={}", leaf.name, depth(&leaf));
}
