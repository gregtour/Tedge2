// Team Duck Game Engine v2.0
// Copyright (C) 2025

// @build {
// class:ChessPiece
// after:(SceneNode)
// after:(MeshGenerator)
// include:(SceneNode)
// include:(MeshGenerator)
// incldue:(TextureShader)
// include:(NormalSpecularShader)
// include:(TestShader)
// include:($Noise)
// include:(TextureGenerator)
// include:(v4setRGBA)
// }

class ChessPiece extends SceneNode
{
    constructor(pieceType, pieceColor)
    {
        super(pieceType);

        if (pieceColor === "Black") {
            v4setRGBA(this.color, 0.2, 0.2, 0.2, 1.0);
        } else {
            v4setRGBA(this.color, 0.8, 0.8, 0.8, 1.0);
        }

        this.pieceType = pieceType;
    }

    load()
    {
        this.shader = this.scene.asset(Shader.create(NormalSpecularShader));

        let pieceType = this.pieceType;
        if (pieceType === "King") {
            this.mesh = ChessPiece.kingMesh();
        }
        else if (pieceType === "Queen") {
            this.mesh = ChessPiece.queenMesh();
        }
        else if (pieceType === "Bishop") {
            this.mesh = ChessPiece.bishopMesh();
        }
        else if (pieceType === "Knight") {
            this.mesh = ChessPiece.knightMesh();
        }
        else if (pieceType === "Rook") {
            this.mesh = ChessPiece.rookMesh();
        }
        else {
            this.mesh = ChessPiece.pawnMesh();
        }

        this.scene.asset(this.mesh);
    }

    // @define:CHESS_PIECE_X_RES [32]
    // @define:CHESS_PIECE_Y_RES [32]

    // @define:CHESS_PIECE_HEIGHT [3.5]
    // @define:CHESS_PIECE_BEVEL_MIN [0.10]
    // @define:CHESS_PIECE_BEVEL_AMT [0.15]
    // @define:CHESS_PIECE_CONE_SCALE [0.50]
    // @define:CHESS_PIECE_CONE_ADJUST [0.10]

    // @define:CHESS_PIECE_SCALE [0.90]

    static kingMesh()
    {
        // @define:KING_BEVEL_START [0.50]
        // @define:KING_BEVEL_END [0.55]
        // @define:KING_BEVEL_AMT [0.25]
        // @define:KING_BEVEL_TOP_START [0.65]
        // @define:KING_BEVEL_TOP_END [0.79]
        // @define:KING_CROSS_START [0.87]
        // @define:KING_CROSS_END [0.92]
        // @define:KING_CROSS_SIZE [0.45]
        return MeshGenerator.create(function (vertex, uv, theta, y) {
            let s = CHESS_PIECE_CONE_SCALE * (1.0 - y) + CHESS_PIECE_CONE_ADJUST;
            if (y <= CHESS_PIECE_BEVEL_MIN) {
                s = s + CHESS_PIECE_BEVEL_AMT;
            }
            else if (y >= KING_BEVEL_START && y <= KING_BEVEL_END) {
                s = s + KING_BEVEL_AMT;
            }
            else if (y >= KING_BEVEL_TOP_START && y <= KING_BEVEL_TOP_END) {
                s = 0.8 * y - 0.1;
            }
            else if (y >= KING_CROSS_START && y <= KING_CROSS_END) {
                if (Math.abs(Math.sin(theta)) > 0.90) {
                    s = KING_CROSS_SIZE;
                    vertex[2] *= 0.50;
                    vertex[1] += (y - 0.5*(KING_CROSS_START + KING_CROSS_END));
                }
            }
            vertex[0] *= CHESS_PIECE_SCALE * s;
            vertex[1] *= CHESS_PIECE_SCALE * CHESS_PIECE_HEIGHT;
            vertex[2] *= CHESS_PIECE_SCALE * s;
            return;
        }, {
            name: "King",
            method: "CYLINDER",
            xsteps: CHESS_PIECE_X_RES,
            zsteps: CHESS_PIECE_Y_RES,
            smoothing: ChessPiece.SMOOTHING
        })
    }

    static queenMesh()
    {
        // @define:QUEEN_BEVEL_START [0.50]
        // @define:QUEEN_BEVEL_END [0.55]
        // @define:QUEEN_BEVEL_AMT [0.25]
        // @define:QUEEN_BEVEL_TOP_START [0.70]
        // @define:QUEEN_BEVEL_TOP_END [0.88]
        // @define:QUEEN_HEIGHT_MAX [0.95]
        return MeshGenerator.create(function (vertex, uv, theta, y) {
            let s = CHESS_PIECE_CONE_SCALE * (1.0 - y) + CHESS_PIECE_CONE_ADJUST;
            if (y <= CHESS_PIECE_BEVEL_MIN) {
                s = s + CHESS_PIECE_BEVEL_AMT;
            }
            else if (y >= QUEEN_BEVEL_START && y <= QUEEN_BEVEL_END) {
                s = s + QUEEN_BEVEL_AMT;
            }
            else if (y >= QUEEN_BEVEL_TOP_START && y <= QUEEN_BEVEL_TOP_END) {
                s = 0.8 * y - 0.2;
            }
            vertex[0] *= CHESS_PIECE_SCALE * s;
            vertex[1] *= CHESS_PIECE_SCALE * CHESS_PIECE_HEIGHT;
            vertex[2] *= CHESS_PIECE_SCALE * s;
            if (y >= QUEEN_HEIGHT_MAX) {
                vertex[1] *= QUEEN_HEIGHT_MAX;
            }
            return;
        }, {
            name: "Queen",
            method: "CYLINDER",
            xsteps: CHESS_PIECE_X_RES,
            zsteps: CHESS_PIECE_Y_RES,
            smoothing: ChessPiece.SMOOTHING
        })
    }

    static bishopMesh()
    {
        // @define:BISHOP_BEVEL_START [0.45]
        // @define:BISHOP_BEVEL_END [0.50]
        // @define:BISHOP_BEVEL_AMT [0.20]
        // @define:BISHOP_BEVEL_TOP_START [0.65]
        // @define:BISHOP_BEVEL_TOP_MID [0.80]
        // @define:BISHOP_BEVEL_TOP_END [0.95]
        // @define:BISHOP_INDENT_START [0.70]
        // @define:BISHOP_INDENT_END [0.90]
        // @define:BISHOP_PIECE_SCALE [0.75]
        return MeshGenerator.create(function (vertex, uv, theta, y) {
            let s = CHESS_PIECE_CONE_SCALE * (1.0 - y) + CHESS_PIECE_CONE_ADJUST;
            if (y <= CHESS_PIECE_BEVEL_MIN) {
                s = s + CHESS_PIECE_BEVEL_AMT;
            }
            else if (y >= BISHOP_BEVEL_START && y <= BISHOP_BEVEL_END) {
                s = s + BISHOP_BEVEL_AMT;
            }
            else if (y >= BISHOP_BEVEL_TOP_START && y <= BISHOP_BEVEL_TOP_END) {
                s = y - BISHOP_BEVEL_TOP_MID;
                s = 0.50 - 1.5 * Math.abs(s);
            }
            if (y >= BISHOP_INDENT_START && y <= BISHOP_INDENT_END)
            {
                //let indent = Math.abs(Math.cos(1.0 + theta + 8.0 * y)) + 0.20;
                let angle = theta + 1.5;
                if (angle > 6.283) angle -= 6.283;
                if (angle < 0) angle += 6.283;
                let mirrorAngle = Math.abs(angle - 3.142);
                let indent = 1.0 - Math.abs(Math.sin(3.7 - 6.0 * y + mirrorAngle)) + 0.30;
                if (mirrorAngle > 1.0 && indent < s) {
                    s = indent;
                }
            }

            if (isNaN(theta)) {
                vertex[1] += 0.01;
            }

            vertex[0] *= BISHOP_PIECE_SCALE * s;
            vertex[1] *= BISHOP_PIECE_SCALE * CHESS_PIECE_HEIGHT;
            vertex[2] *= BISHOP_PIECE_SCALE * s;
            return;
        }, {
            name: "Bishop",
            method: "CYLINDER",
            xsteps: CHESS_PIECE_X_RES,
            zsteps: CHESS_PIECE_Y_RES,
            smoothing: ChessPiece.SMOOTHING
        })
    }

    static knightMesh()
    {
        // @define:KNIGHT_SQUASH_START [0.20]
        // @define:KNIGHT_SQUASH_END [0.35]
        // @define:KNIGHT_SQUASH_X [0.50]
        // @define:KNIGHT_HEIGHT_SCALE [0.80]
        return MeshGenerator.create(function (vertex, uv, theta, y) {
            let s = 0.5;
            if (y <= CHESS_PIECE_BEVEL_MIN) {
                s = CHESS_PIECE_CONE_SCALE * (1.0 - y) + CHESS_PIECE_CONE_ADJUST;
                s = s + CHESS_PIECE_BEVEL_AMT;
            }
            else if (y <= KNIGHT_SQUASH_END)
            {
                let squash = (y - KNIGHT_SQUASH_START) / (KNIGHT_SQUASH_END - KNIGHT_SQUASH_START);
                vertex[0] *= squash * KNIGHT_SQUASH_X + 1.0 * (1.0 - squash);
            }
            else
            {
                vertex[0] *= KNIGHT_SQUASH_X;
            }
            vertex[0] *= CHESS_PIECE_SCALE * s;
            vertex[1] *= KNIGHT_HEIGHT_SCALE * CHESS_PIECE_HEIGHT;
            vertex[2] *= CHESS_PIECE_SCALE * s;
            return;
        }, {
            name: "Knight",
            method: "CYLINDER",
            xsteps: CHESS_PIECE_X_RES,
            zsteps: CHESS_PIECE_Y_RES,
            smoothing: ChessPiece.SMOOTHING
        })
    }

    static rookMesh()
    {
        // @define:ROOK_TOP_START [0.65]
        // @define:ROOK_LEDGE_START [0.80]
        // @define:ROOK_LEDGE_OVERFLOW [0.90]
        // @define:ROOK_TOP_END [1.01]
        // @define:ROOK_HEIGHT_MAX [0.70]
        // @define:ROOK_PIECE_SCALE [0.80]
        return MeshGenerator.create(function (vertex, uv, theta, y) {
            let s = CHESS_PIECE_CONE_SCALE * (1.0 - y) + CHESS_PIECE_CONE_ADJUST;
            if (y <= CHESS_PIECE_BEVEL_MIN) {
                s = s + CHESS_PIECE_BEVEL_AMT;
            }
            else if (y >= ROOK_TOP_START && y <= ROOK_TOP_END) {
                s = 0.55;
                if (y >= ROOK_LEDGE_START)
                {
                    let ledge = Math.abs(Math.cos(0.8 + 2.0 * theta));

                    if (y > ROOK_LEDGE_OVERFLOW) {
                        vertex[1] -= 2.0 * (y - ROOK_LEDGE_OVERFLOW);
                        s *= 0.60;
                    }
                    
                    if (ledge < 0.7)
                    {
                        vertex[1] = ROOK_LEDGE_START;
                    }
                }
            }
            vertex[0] *= ROOK_PIECE_SCALE * s;
            vertex[1] *= ROOK_HEIGHT_MAX * CHESS_PIECE_HEIGHT;
            vertex[2] *= ROOK_PIECE_SCALE * s;
            return;
        }, {
            name: "Rook",
            method: "CYLINDER",
            xsteps: CHESS_PIECE_X_RES,
            zsteps: CHESS_PIECE_Y_RES,
            smoothing: ChessPiece.SMOOTHING
        })
    }

    static pawnMesh()
    {
        // @define:PAWN_CONE_SCALE [0.80]
        // @define:PAWN_BUBBLE_START [0.70]
        // @define:PAWN_BUBBLE_CENTER [0.85]
        // @define:PAWN_BUBBLE_RADIUS [0.60]
        // @define:PAWN_BUBBLE_SCALE [10.0]
        // @define:PAWN_SCALE [0.50]

        return MeshGenerator.create(function (vertex, uv, theta, y) {
            let s = PAWN_CONE_SCALE * (1.0 - y) + CHESS_PIECE_CONE_ADJUST;
            if (y <= CHESS_PIECE_BEVEL_MIN) {
                s = s + CHESS_PIECE_BEVEL_AMT;
            }
            else if (y >= PAWN_BUBBLE_START) {
                s = (y - PAWN_BUBBLE_CENTER);
                s = PAWN_BUBBLE_RADIUS - PAWN_BUBBLE_SCALE * s * s;
            }
            vertex[0] *= PAWN_SCALE * s;
            vertex[1] *= PAWN_SCALE * CHESS_PIECE_HEIGHT;
            vertex[2] *= PAWN_SCALE * s;

            if (isNaN(theta)) {
                vertex[1] += 0.08;
            }

            return;
        }, {
            name: "Pawn",
            method: "CYLINDER",
            xsteps: CHESS_PIECE_X_RES,
            zsteps: CHESS_PIECE_Y_RES,
            smoothing: ChessPiece.SMOOTHING
        });
    }
}

ChessPiece.SMOOTHING = MeshGenerator.SMOOTHING_FLAT;
//ChessPiece.SMOOTHING = MeshGenerator.SMOOTHING_SMOOTH;

// @end
