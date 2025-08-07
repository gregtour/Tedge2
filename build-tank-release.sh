cd backend
javac *.java -d class &&
cd ../web  &&
java -cp ../backend/class BuildMain -release -target TankArena.xml &&
echo "Done"
