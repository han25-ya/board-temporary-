#include <iostream>
#include <fstream>
#include <string>
using namespace std;


int main(){
    long long int Num;
    cout << "Enter a number: ";
    cin >> Num;

    ofstream outFile("data/serverInformation.json");
    outFile << "{\"howmany\":" << Num << "}";
    outFile.close();

    ofstream outData("data/post.json");
    outData << "[";
    for(int i = Num; i > 0; i--){
        outData << "{\"id\":" << i << ",\"writer\":\"test\",\"title\":\"test" << i << "\",\"content\":\"1234567890\",\"comments\":[{\"id\":1,\"writer\":\"test\",\"content\":\"comment for post " << i << "\"},{\"id\":2,\"writer\":\"test\",\"content\":\"comment for post " << i << "\"}],\"year\":2026,\"month\":\"02\",\"day\":\"11\",\"time\":\"23:59\",\"views\":0}";
        if(i != 1){
            outData << ",";
        }
    }
    outData << "]";
    outData.close();

    return 0;
}