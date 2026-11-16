fn consume(v: Vec<String>) -> usize { v.len() }

fn main() {
    let prompts = vec![String::from("hi")];
    let n = consume(prompts);
    println!("{} {}", n, prompts.len());
}
