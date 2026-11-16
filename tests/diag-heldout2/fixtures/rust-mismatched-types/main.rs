fn tokens_per_second(tokens: u32, millis: u64) -> f64 {
    let secs: f64 = millis / 1000;
    tokens as f64 / secs
}

fn main() {
    println!("{:.1} tok/s", tokens_per_second(128, 4200));
}
