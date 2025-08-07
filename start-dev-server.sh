cd backend
javac *.java -d class
cd ../web
# java -cp ../backend/class BuildMain -debug -watch -server -target TankArena.xml
java -cp ../backend/class BuildMain -release -target TankArena.xml
