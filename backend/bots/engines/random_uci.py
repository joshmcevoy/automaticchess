#!/usr/bin/env python3
"""A small UCI engine that chooses a random legal move."""

import random
import sys
import threading

import chess


class RandomEngine:
    def __init__(self):
        self.board = chess.Board()
        self.search_thread = None
        self.search_done = threading.Event()

    @staticmethod
    def send(message):
        print(message, flush=True)

    def position(self, args):
        if not args:
            return
        if args[0] == "startpos":
            board = chess.Board()
            remaining = args[1:]
        elif args[0] == "fen" and len(args) >= 7:
            board = chess.Board(" ".join(args[1:7]))
            remaining = args[7:]
        else:
            return

        if remaining and remaining[0] == "moves":
            for move in remaining[1:]:
                board.push_uci(move)
        self.board = board

    def go(self, args):
        self.stop()
        legal_moves = list(self.board.legal_moves)
        if "searchmoves" in args:
            # UCI searchmoves is followed by moves until another go keyword.
            keywords = {"wtime", "btime", "winc", "binc", "movestogo", "depth",
                        "nodes", "mate", "movetime", "infinite", "ponder"}
            candidates = []
            for token in args[args.index("searchmoves") + 1:]:
                if token in keywords:
                    break
                candidates.append(token)
            legal_moves = [move for move in legal_moves if move.uci() in candidates]

        move = random.choice(legal_moves).uci() if legal_moves else "0000"
        self.search_done = threading.Event()

        def search():
            # A random move needs no thinking time. Infinite and ponder searches
            # must still wait until the caller asks them to finish.
            if "infinite" in args or "ponder" in args:
                self.search_done.wait()
            self.send(f"bestmove {move}")

        self.search_thread = threading.Thread(target=search, daemon=True)
        self.search_thread.start()

    def stop(self):
        if self.search_thread is not None:
            self.search_done.set()
            self.search_thread.join()
            self.search_thread = None

    def run(self):
        for line in sys.stdin:
            parts = line.split()
            if not parts:
                continue
            command, args = parts[0], parts[1:]

            if command == "uci":
                self.send("id name Random Engine")
                self.send("id author Random Engine")
                self.send("uciok")
            elif command == "isready":
                self.send("readyok")
            elif command == "ucinewgame":
                self.board.reset()
            elif command == "position":
                self.position(args)
            elif command == "go":
                self.go(args)
            elif command in ("stop", "ponderhit"):
                self.stop()
            elif command == "quit":
                self.stop()
                break


if __name__ == "__main__":
    RandomEngine().run()
