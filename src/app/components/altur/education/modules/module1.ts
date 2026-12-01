// PUBLIC VERSION. Only the free part of the course is in this file: Module 1's first half in full,
// and lesson titles for the rest. The full course stays on the owner's computer and is never published.
// Module 1, Setup & Foundations: the module that takes a complete beginner from
// "what happens when I click buy" to a first fully planned trade. Every number
// in it is an example and says so; nothing is a signal or a promise.

import type { Module } from "./content";

export const M1: Module = {
    "n": 1,
    "title": "Setup & Foundations",
    "line": "Everything a beginner needs before a first real trade: how a trade actually happens, the order book, every order type, long and short, spot and futures, leverage, margin, liquidation, position size, fees, funding, the hours and the news, and a first trade planned end to end.",
    "lessons": [
        {
            "title": "What happens when you click buy",
            "summary": "Buyers, sellers, the price, and who is on the other side of your trade.",
            "steps": [
                {
                    "kind": "lab",
                    "title": "Your first chart",
                    "lab": "read",
                    "body": [
                        "Before any theory, touch a real market. Three clicks, then the hours that really followed."
                    ]
                },
                {
                    "kind": "read",
                    "title": "A price is the last agreement",
                    "body": [
                        "The price you see on a chart is not set by the exchange. It is simply the price at which the last buyer and the last seller agreed. Every second, thousands of people want to buy and sell, each at the price they find fair. When two of them meet, a trade happens, and that becomes the new price.",
                        "This is the first thing to understand about trading: for every person who buys, someone else sells. You are never trading against \"the market\" as a single thing. You are trading against other people, and against firms with more data, more speed and more experience. That is why rules matter from the very first trade."
                    ]
                },
                {
                    "kind": "read",
                    "title": "Bid, ask and spread",
                    "body": [
                        "At any moment there are two prices, not one."
                    ],
                    "points": [
                        [
                            "Bid",
                            "The highest price someone is currently willing to pay. If you sell right now, you sell at the bid."
                        ],
                        [
                            "Ask",
                            "The lowest price someone is currently willing to sell at. If you buy right now, you buy at the ask."
                        ],
                        [
                            "Spread",
                            "The gap between the two. On Bitcoin it is usually tiny; on small coins it can be large, and it is a cost you pay the moment you enter."
                        ]
                    ]
                },
                {
                    "kind": "tool",
                    "title": "The order book, live",
                    "tool": "book",
                    "body": [
                        "This is an example order book. Buy or sell a quantity and watch which orders you take, the price you really get, and how the spread and slippage change. Example figures, not market data."
                    ]
                },
                {
                    "kind": "choice",
                    "title": "Your first fill",
                    "prompt": "The bid is 99,990 and the ask is 100,000. You place a market buy. Roughly what price do you pay?",
                    "options": [
                        {
                            "label": "100,000, the ask",
                            "correct": true,
                            "feedback": "Yes. A market buy takes the cheapest seller waiting, which is the ask. Had you sold instead, you would have received the bid, 99,990."
                        },
                        {
                            "label": "99,990, the bid",
                            "feedback": "The bid is what buyers offer. To buy at once, you have to take what sellers ask: 100,000."
                        },
                        {
                            "label": "99,995, the middle",
                            "feedback": "The middle is only a reference. Nobody is selling there; a market buy pays the ask."
                        }
                    ]
                }
            ]
        },
        {
            "title": "Your trading desk",
            "summary": "Choosing an exchange, verifying, securing, and organising your accounts and charts.",
            "steps": [
                {
                    "kind": "read",
                    "title": "Three tools, set up once",
                    "body": [
                        "A trader works with three things. Set up properly once, they stay out of the way and protect you."
                    ],
                    "points": [
                        [
                            "The exchange",
                            "Where your money and your positions are held, and where orders are executed: Bybit, Binance, OKX, Bitget, Hyperliquid and others."
                        ],
                        [
                            "The charts",
                            "Where you read the market. Most traders read on TradingView whatever exchange they trade on, because the tools are better and the layout stays the same."
                        ],
                        [
                            "The journal",
                            "Where every trade is recorded with its reason, its plan and its result. Without a journal you cannot know what works; you only remember what hurt."
                        ]
                    ]
                },
                {
                    "kind": "read",
                    "title": "Choosing an exchange",
                    "body": [
                        "Choose an exchange the way you would choose a bank. Before deposit, check four things: that it is allowed to serve the country you live in, how long it has operated and how it handled past incidents, the liquidity on the markets you want to trade (a deep order book means less slippage), and its fees.",
                        "Most exchanges require identity verification, called KYC (know your customer): a document and a photo. It is a legal requirement in most countries. Never send these documents through a chat, an email or a link someone sends you: only through the exchange's own app or website."
                    ]
                },
                {
                    "kind": "sort",
                    "title": "Secure the account",
                    "prompt": "Sort each habit: does it protect the account, or put it at risk?",
                    "categories": [
                        "Protects",
                        "Puts at risk"
                    ],
                    "items": [
                        {
                            "text": "Two-factor authentication with an authenticator app",
                            "answer": "Protects",
                            "why": "A stolen password alone is no longer enough to log in."
                        },
                        {
                            "text": "Two-factor authentication by SMS only",
                            "answer": "Puts at risk",
                            "why": "Better than nothing, but phone numbers can be stolen by SIM swap. An authenticator app or a security key is safer."
                        },
                        {
                            "text": "The same password as your email",
                            "answer": "Puts at risk",
                            "why": "One leak opens both accounts."
                        },
                        {
                            "text": "A withdrawal address whitelist",
                            "answer": "Protects",
                            "why": "Funds can only leave to addresses you approved in advance, usually with a waiting period for new ones."
                        },
                        {
                            "text": "An anti-phishing code in the exchange's emails",
                            "answer": "Protects",
                            "why": "Real emails from the exchange show your secret code; fake ones cannot."
                        },
                        {
                            "text": "An API key with withdrawal permission, given to a journal",
                            "answer": "Puts at risk",
                            "why": "A journal only needs to read. A read-only key cannot trade or move funds."
                        },
                        {
                            "text": "Logging in from a link received by message",
                            "answer": "Puts at risk",
                            "why": "Phishing pages copy exchange logins perfectly. Type the address yourself or use a bookmark."
                        },
                        {
                            "text": "Someone from \"support\" contacts you first and asks for a code",
                            "answer": "Puts at risk",
                            "why": "Real support never asks for your password, your 2FA code or your recovery phrase."
                        }
                    ]
                },
                {
                    "kind": "read",
                    "title": "Organise your money",
                    "body": [
                        "Keep long-term savings and trading money apart. Most exchanges let you open sub-accounts: one for trading, one for holding. A bad day, or a liquidation, in the trading account then cannot touch what you hold for the long term.",
                        "Only move into the trading account money you can afford to lose entirely. This is not a pessimistic rule; it is what lets you follow your plan calmly, without the fear that makes people move their stops."
                    ]
                },
                {
                    "kind": "choice",
                    "title": "A message from support",
                    "prompt": "You receive a message: \"Your account is locked. Reply with your 2FA code to unlock it.\" What do you do?",
                    "options": [
                        {
                            "label": "Ignore it and open the exchange yourself to check",
                            "correct": true,
                            "feedback": "Yes. Real support never asks for a code. If something were wrong, you would see it by logging in through the official app or address."
                        },
                        {
                            "label": "Send the code quickly so the account is not lost",
                            "feedback": "That is exactly how accounts are emptied. No real support team ever asks for your code."
                        },
                        {
                            "label": "Click the link in the message to check",
                            "feedback": "The link is the trap. Open the exchange yourself, never through the message."
                        }
                    ]
                }
            ]
        },
        {
            "title": "Every order you can place",
            "summary": "Market, limit, stop, stop-limit, take profit, reduce-only and post-only.",
            "steps": [
                {
                    "kind": "read",
                    "title": "The two families",
                    "body": [
                        "Every order belongs to one of two families. Understanding which one you are using tells you what you will pay and whether you will be filled."
                    ],
                    "points": [
                        [
                            "Takes liquidity",
                            "Fills at once against orders already waiting. Certain to fill, not certain of the price. Pays the higher taker fee. Market orders and triggered stops."
                        ],
                        [
                            "Makes liquidity",
                            "Waits in the order book for someone to come to it. Certain of the price, not certain to fill. Usually pays the lower maker fee. Limit orders."
                        ]
                    ]
                },
                {
                    "kind": "read",
                    "title": "The orders, one by one",
                    "body": [
                        "You will use these every day. Take the time to know each one."
                    ],
                    "points": [
                        [
                            "Market",
                            "Buy or sell now, at the best price available. Use it when being in or out matters more than the exact price."
                        ],
                        [
                            "Limit",
                            "Buy at this price or lower, or sell at this price or higher. A limit buy sits below the current price; a limit sell sits above it."
                        ],
                        [
                            "Stop (stop-market)",
                            "Waits until a trigger price is touched, then sends a market order. Used for stop losses, and to buy breakouts above the price."
                        ],
                        [
                            "Stop-limit",
                            "Waits for a trigger, then sends a limit order. Controls the price, but in a fast move it may never fill: dangerous as a stop loss."
                        ],
                        [
                            "Take profit",
                            "A pre-set exit in profit, placed when the trade is opened."
                        ],
                        [
                            "Reduce-only",
                            "Can only make a position smaller, never open a new one or flip it. Use it on every exit order."
                        ],
                        [
                            "Post-only",
                            "A limit order that is cancelled if it would fill at once. Guarantees the maker fee."
                        ]
                    ]
                },
                {
                    "kind": "tool",
                    "title": "Where each order fills",
                    "tool": "orders",
                    "body": [
                        "Choose an order and move the price. See when it fills, and what the fill would be."
                    ]
                },
                {
                    "kind": "lab",
                    "title": "Place your orders on a real chart",
                    "lab": "orders",
                    "body": [
                        "Three missions on real Bitcoin candles. Choose the order, place it on the chart, then watch the hours that really followed."
                    ]
                },
                {
                    "kind": "choice",
                    "title": "The right stop loss",
                    "prompt": "Which order type should protect a position as its stop loss?",
                    "options": [
                        {
                            "label": "Stop-market, reduce-only",
                            "correct": true,
                            "feedback": "Yes. It guarantees the exit, even if the price is a little worse in a fast move, and reduce-only means it can never open an unwanted position."
                        },
                        {
                            "label": "Stop-limit",
                            "feedback": "In a fast drop, price can jump past the limit and the order never fills: the position stays open while the loss grows."
                        },
                        {
                            "label": "No order: close it by hand when needed",
                            "feedback": "When the moment comes, you may be away, asleep or hesitating. The stop is placed with the trade."
                        }
                    ]
                }
            ]
        },
        {
            "title": "Long and short",
            "summary": "Making money when price rises, and when it falls.",
            "steps": [
                {
                    "kind": "read",
                    "title": "Two directions",
                    "body": [
                        "Going long means buying first and selling later: you profit if the price rises. This is what most people imagine when they think of trading.",
                        "Going short means selling first and buying back later: you profit if the price falls. On crypto futures, shorting is as simple as pressing sell. You do not need to own the coin.",
                        "Both directions use the same rules: an entry, a stop on the other side of the idea, a target, and a size calculated from the risk."
                    ]
                },
                {
                    "kind": "tool",
                    "title": "Long and short, side by side",
                    "tool": "longshort",
                    "body": [
                        "Move the price after entry. See how the same move affects a long and a short. Example figures."
                    ]
                },
                {
                    "kind": "lab",
                    "title": "Where the stop goes",
                    "lab": "short",
                    "body": [
                        "Now the other direction, on the same real chart."
                    ]
                }
            ]
        },
        {
            "title": "Spot and perpetual futures",
            "summary": "Owning a coin, or a contract on its price: mark price, margin modes and funding.",
            "steps": [
                {
                    "kind": "read",
                    "title": "Spot",
                    "body": [
                        "On the spot market, you buy the coin itself. It is yours; you can withdraw it to a wallet. You can only profit when price rises, and the most you can lose is what you paid. Spot is where long-term holding belongs."
                    ]
                },
                {
                    "kind": "read",
                    "title": "Perpetual futures",
                    "body": [
                        "A perpetual future (a \"perp\") is a contract that follows the price of a coin, with no expiry date. You never own the coin. You can go long or short, and you can use leverage.",
                        "Because the contract is not the coin, its price could drift away from the real price. Two mechanisms keep it close: the mark price and the funding rate."
                    ],
                    "points": [
                        [
                            "Last price",
                            "The price of the last trade on that exchange. Can spike for a second on a thin moment."
                        ],
                        [
                            "Mark price",
                            "A fair price calculated from several exchanges. Liquidations and unrealised profit use the mark price, so that one spike on one exchange does not liquidate everyone."
                        ],
                        [
                            "Funding rate",
                            "A payment exchanged between longs and shorts, usually every eight hours. Some exchanges and pairs pay every four hours or every hour: check the contract details. When it is positive, longs pay shorts; when negative, shorts pay longs. It pulls the contract back towards the real price."
                        ]
                    ]
                },
                {
                    "kind": "read",
                    "title": "Isolated and cross margin",
                    "body": [
                        "When you open a leveraged position, you choose how much of your account backs it."
                    ],
                    "points": [
                        [
                            "Isolated",
                            "Only the margin assigned to this position can be lost. If it is liquidated, the rest of the account is untouched. Recommended for beginners."
                        ],
                        [
                            "Cross",
                            "The whole account balance backs every position. Liquidation comes later, but a single bad trade can draw down the entire account."
                        ]
                    ]
                },
                {
                    "kind": "tool",
                    "title": "Isolated or cross",
                    "tool": "margin",
                    "body": [
                        "Same account, same trade, same move against you. See what each margin mode puts at stake. Simplified example."
                    ]
                },
                {
                    "kind": "sort",
                    "title": "Spot or futures",
                    "prompt": "Sort each statement.",
                    "categories": [
                        "Spot",
                        "Perpetual futures"
                    ],
                    "items": [
                        {
                            "text": "You own the coin and can withdraw it",
                            "answer": "Spot",
                            "why": "Spot is the coin itself."
                        },
                        {
                            "text": "You can profit from a falling price",
                            "answer": "Perpetual futures",
                            "why": "Shorting is built in."
                        },
                        {
                            "text": "You pay or receive funding",
                            "answer": "Perpetual futures",
                            "why": "Funding keeps the contract close to the coin's price."
                        },
                        {
                            "text": "There is no liquidation",
                            "answer": "Spot",
                            "why": "Without leverage there is nothing to liquidate. Price can still fall a long way."
                        },
                        {
                            "text": "You can use leverage",
                            "answer": "Perpetual futures",
                            "why": "Futures allow a position larger than the margin."
                        }
                    ]
                }
            ]
        },
        {
            "title": "Leverage and liquidation",
            "summary": "What leverage really changes, and the one thing it does not.",
            "steps": []
        },
        {
            "title": "Risk and position size",
            "summary": "Decide the loss first. The stop then sets the size.",
            "steps": []
        },
        {
            "title": "Fees and funding",
            "summary": "What a trade really costs, and why it matters more with leverage.",
            "steps": []
        },
        {
            "title": "The hours and the news",
            "summary": "When the market is busy, and the releases that move it.",
            "steps": []
        },
        {
            "title": "Your first trade, end to end",
            "summary": "From the idea to the journal, every step in order.",
            "steps": []
        },
        {
            "title": "Final check",
            "summary": "Ten questions on the whole module, then what comes next.",
            "steps": []
        }
    ]
};
