#!/bin/sh
# Embree ve gürültü temizleyici aynı klasörden (Blender'ın paketi) gelir, böylece TBB çakışmaz
B=/opt/bl/v/lib/python3.13/site-packages/bpy/lib
g++ -O3 -march=native -ffast-math -fopenmp -shared -fPIC iz.cpp -o /opt/bl/iz.so -Wl,--disable-new-dtags -Wl,-rpath,$B $B/libembree4.so.4 -Wl,--allow-shlib-undefined
