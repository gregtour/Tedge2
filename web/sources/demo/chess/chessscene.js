// Team Duck Game Engine v2.0
// Copyright (C) 2025

// @build {
// class:ChessScene
// after:(Scene)
// include:(ChessBoard)
// include:(ChessPiece)
// include:(OrbitCamera)
// include:(ShadowMap)
// include:(v3setXYZ)
// }

class ChessScene extends Scene
{
    constructor()
    {
        super();

        this.board = new ChessBoard();
        this.worldRoot.add(this.board);

        this.chessPieces = [];

        let sides = ["White", "Black"]
        let pieceNames = ["Rook", "Knight", "Bishop", "King", "Queen", "Bishop", "Knight", "Rook"];

        for (let x = 0; x < 8; x++)
        {
            for (let i = 0; i < 2; i++)
            {
                let side = sides[i];

                let pawn = new ChessPiece("Pawn", side);
                v3setXYZ(pawn.pos, 2.0*x - 7.0, 0.0, -5.0 + 10.0 * i);
                this.board.addChild(pawn);

                let piece = new ChessPiece(pieceNames[x], side);
                v3setXYZ(piece.pos, 2.0*x - 7.0, 0.0, -7.0 + 14.0 * i);
                this.board.addChild(piece);

                this.chessPieces.push(piece, pawn);
            }
        }

        this.sceneCamera = new OrbitCamera();
        //this.sceneCamera.distance = 20.0;
        //v3setXYZ(this.sceneCamera.orbitPoint, 0.0, -2.0, 0.0);
        this.simRoot.add(this.sceneCamera);
    }

    load() 
    {
        super.load();
    }

    start()
    {
        super.start();
    }
}

// @end
