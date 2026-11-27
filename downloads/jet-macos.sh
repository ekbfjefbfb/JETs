#!/usr/bin/env sh
git clone https://github.com/ekbfjefbfb/JETs
cd JETs
cargo build --release -p jet-app -p jet-cli
mkdir -p "$HOME/.local/bin"
cp target/release/jet target/release/team "$HOME/.local/bin/"
